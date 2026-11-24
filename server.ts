import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword, initDatabase, verifyPassword } from './server/db.ts';
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  getEffectivePermissions,
  hasAnyPermission,
  isOwnerRole,
  logAdminActivity,
  normalizeAdminRole,
} from './server/rbac.ts';

dotenv.config();
initDatabase();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  sub: number;
  type: 'staff' | 'customer';
  role?: string;
  name: string;
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24): string {
  const full: TokenPayload = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): TokenPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

interface VerifiedStaffContext {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  effectivePermissions: string[];
}

function requireStaff(allowedRoles?: string[], requiredPermissions?: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = extractBearer(req);
    if (!token || token.type !== 'staff') {
      res.status(401).json({ error: 'Administrator authentication required. Customer accounts cannot access admin APIs.' });
      return;
    }

    let staffCtx: VerifiedStaffContext | null = null;

    if (token.sub === 0 && (process.env.ADMIN_PASSCODE || '').trim()) {
      staffCtx = {
        id: 0,
        name: token.name || 'Owner / Super Admin',
        email: 'owner@merkatotv.et',
        role: 'Owner / Super Admin',
        permissions: [...ADMIN_PERMISSIONS],
        effectivePermissions: [...ADMIN_PERMISSIONS],
      };
    } else if (token.sub > 0) {
      const row = db
        .prepare('SELECT id, name, email, role, permissions_json, is_active FROM staff_users WHERE id = ?')
        .get(token.sub) as Record<string, unknown> | undefined;
      if (!row || Number(row.is_active) !== 1) {
        res.status(403).json({ error: 'Administrator account is inactive or no longer exists.' });
        return;
      }
      const normRole = normalizeAdminRole(String(row.role));
      if (!normRole) {
        res.status(403).json({ error: 'Unrecognized administrator role.' });
        return;
      }
      const customPerms = safeJsonParse<string[]>(String(row.permissions_json || '[]'), []);
      staffCtx = {
        id: Number(row.id),
        name: String(row.name),
        email: String(row.email),
        role: normRole,
        permissions: customPerms,
        effectivePermissions: getEffectivePermissions(normRole, customPerms),
      };
    }

    if (!staffCtx) {
      res.status(401).json({ error: 'Invalid administrator session.' });
      return;
    }

    const owner = isOwnerRole(staffCtx.role);
    if (!owner && allowedRoles !== undefined) {
      if (allowedRoles.length === 0) {
        res.status(403).json({ error: 'Only Owner / Super Admin can perform this action.' });
        return;
      }
      const normalizedAllowed = allowedRoles.map((r) => normalizeAdminRole(r) || r);
      const roleMatch = normalizedAllowed.includes(staffCtx.role) || staffCtx.role === 'General Manager';
      const permMatch = requiredPermissions ? hasAnyPermission(staffCtx.role, staffCtx.permissions, requiredPermissions) : false;
      if (!roleMatch && !permMatch) {
        res.status(403).json({ error: 'Insufficient role permissions for this action.' });
        return;
      }
    }

    (req as Request & { authUser?: TokenPayload; staffContext?: VerifiedStaffContext }).authUser = {
      ...token,
      role: staffCtx.role,
      name: staffCtx.name,
    };
    (req as Request & { staffContext?: VerifiedStaffContext }).staffContext = staffCtx;
    next();
  };
}

function requireOwnerOnly(req: Request, res: Response, next: NextFunction) {
  return requireStaff([])(req, res, next);
}

function requireCustomer(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token || token.type !== 'customer') {
    res.status(401).json({ error: 'Customer authentication required.' });
    return;
  }
  (req as Request & { authUser?: TokenPayload }).authUser = token;
  next();
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapProductRow(row: Record<string, unknown>) {
  const benefits = safeJsonParse<{ en?: string[]; am?: string[] }>(String(row.benefits_json || '{}'), {});
  return {
    id: Number(row.id),
    slug: String(row.slug),
    sku: String(row.sku),
    name_en: String(row.name_en),
    name_am: String(row.name_am),
    brand: String(row.brand),
    category_slug: String(row.category_slug),
    price_etb: Number(row.price_etb),
    original_price_etb: row.original_price_etb != null ? Number(row.original_price_etb) : null,
    stock: Number(row.stock),
    description_en: String(row.description_en),
    description_am: String(row.description_am),
    specs: safeJsonParse(String(row.specs_json || '[]'), []),
    benefits_en: benefits.en || [],
    benefits_am: benefits.am || [],
    colors: safeJsonParse(String(row.colors_json || '[]'), []),
    sizes: safeJsonParse(String(row.sizes_json || '[]'), []),
    warranty_en: String(row.warranty_en || ''),
    warranty_am: String(row.warranty_am || ''),
    images: safeJsonParse(String(row.images_json || '[]'), []),
    video_url: String(row.video_url || ''),
    is_featured: Boolean(row.is_featured),
    is_bestseller: Boolean(row.is_bestseller),
    is_tv_featured: Boolean(row.is_tv_featured),
    tv_program_note: String(row.tv_program_note || ''),
    is_deal: Boolean(row.is_deal),
    deal_expires_at: row.deal_expires_at ? String(row.deal_expires_at) : null,
    rating: Number(row.rating),
    review_count: Number(row.review_count),
    is_demo: Boolean(row.is_demo),
    qr_token: String(row.qr_token),
    qr_scan_count: Number(row.qr_scan_count || 0),
    qr_generated_at: String(row.qr_generated_at),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapOrderRow(row: Record<string, unknown>) {
  return {
    id: Number(row.id),
    order_number: String(row.order_number),
    customer_id: row.customer_id != null ? Number(row.customer_id) : null,
    customer_name: String(row.customer_name),
    phone: String(row.phone),
    alt_phone: String(row.alt_phone || ''),
    region: String(row.region),
    city: String(row.city),
    subcity: String(row.subcity || ''),
    woreda: String(row.woreda || ''),
    address_detail: String(row.address_detail),
    instructions: String(row.instructions || ''),
    payment_method: String(row.payment_method),
    payment_status: String(row.payment_status),
    status: String(row.status),
    subtotal_etb: Number(row.subtotal_etb),
    delivery_fee_etb: Number(row.delivery_fee_etb),
    total_etb: Number(row.total_etb),
    items: safeJsonParse(String(row.items_json || '[]'), []),
    status_history: safeJsonParse(String(row.status_history_json || '[]'), []),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `product-${Date.now()}`;
}

function normalizePhone(p: string): string {
  return p.replace(/[\s\-()]/g, '');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  // Public SEO routes
  app.get('/robots.txt', (_req, res) => {
    const site = db.prepare('SELECT production_domain FROM site_settings WHERE id = 1').get() as { production_domain: string } | undefined;
    const domain = (site?.production_domain || 'https://merkatotv.et').replace(/\/+$/, '');
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${domain}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (_req, res) => {
    const site = db.prepare('SELECT production_domain FROM site_settings WHERE id = 1').get() as { production_domain: string } | undefined;
    const domain = (site?.production_domain || 'https://merkatotv.et').replace(/\/+$/, '');
    const products = db.prepare('SELECT slug, updated_at FROM products').all() as { slug: string; updated_at: string }[];
    const staticRoutes = ['', '/shop', '/live-tv', '/categories', '/deals', '/track-order', '/about', '/contact'];
    const urls = [
      ...staticRoutes.map((r) => `<url><loc>${domain}${r}</loc><changefreq>daily</changefreq></url>`),
      ...products.map((p) => `<url><loc>${domain}/product/${encodeURIComponent(p.slug)}</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod></url>`),
    ];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  });

  // Public Storefront Bootstrap Data
  app.get('/api/bootstrap', (_req, res) => {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC').all();
    const productRows = db.prepare('SELECT * FROM products ORDER BY id DESC').all() as Record<string, unknown>[];
    const slides = (db.prepare('SELECT * FROM hero_slides WHERE active = 1 ORDER BY id ASC').all() as Record<string, unknown>[]).map((s) => ({
      ...s,
      active: Boolean(s.active),
    }));
    const tvRow = db.prepare('SELECT * FROM tv_settings WHERE id = 1').get() as Record<string, unknown>;
    const siteRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;

    res.json({
      categories,
      products: productRows.map(mapProductRow),
      hero_slides: slides,
      tv_settings: tvRow
        ? {
            stream_url: String(tvRow.stream_url || ''),
            program_title_en: String(tvRow.program_title_en),
            program_title_am: String(tvRow.program_title_am),
            presenter_name: String(tvRow.presenter_name),
            presenter_title: String(tvRow.presenter_title),
            featured_product_id: tvRow.featured_product_id ? Number(tvRow.featured_product_id) : null,
            is_live: Boolean(tvRow.is_live),
            schedule: safeJsonParse(String(tvRow.schedule_json || '[]'), []),
            recorded_programs: safeJsonParse(String(tvRow.recorded_programs_json || '[]'), []),
          }
        : null,
      site_settings: siteRow
        ? {
            production_domain: String(siteRow.production_domain),
            business_phone: String(siteRow.business_phone),
            whatsapp_number: String(siteRow.whatsapp_number),
            email: String(siteRow.email),
            address_en: String(siteRow.address_en),
            address_am: String(siteRow.address_am),
            hours_en: String(siteRow.hours_en),
            hours_am: String(siteRow.hours_am),
            logo_data_url: String(siteRow.logo_data_url || ''),
            delivery_zones: safeJsonParse(String(siteRow.delivery_zones_json || '[]'), []),
            payment_providers: safeJsonParse(String(siteRow.payment_providers_json || '[]'), []),
            social_links: safeJsonParse(String(siteRow.social_links_json || '{}'), {
              facebook: '',
              telegram: '',
              tiktok: '',
              youtube: '',
              instagram: '',
            }),
            announcement_bar: safeJsonParse(String(siteRow.announcement_bar_json || '{}'), {
              enabled: false,
              text_en: '',
              text_am: '',
              link: '/deals',
            }),
            page_content: safeJsonParse(String(siteRow.page_content_json || '{}'), {}),
          }
        : null,
    });
  });

  // Public Product listing & filtering
  app.get('/api/products', (req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all() as Record<string, unknown>[];
    let products = rows.map(mapProductRow);

    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const brand = String(req.query.brand || '').trim();
    const inStock = req.query.inStock === 'true';
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || 0);

    if (q) {
      products = products.filter(
        (p) =>
          p.name_en.toLowerCase().includes(q) ||
          p.name_am.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description_en.toLowerCase().includes(q)
      );
    }
    if (category && category !== 'all') {
      products = products.filter((p) => p.category_slug === category);
    }
    if (brand && brand !== 'all') {
      products = products.filter((p) => p.brand === brand);
    }
    if (inStock) {
      products = products.filter((p) => p.stock > 0);
    }
    if (minPrice > 0) {
      products = products.filter((p) => p.price_etb >= minPrice);
    }
    if (maxPrice > 0) {
      products = products.filter((p) => p.price_etb <= maxPrice);
    }

    res.json(products);
  });

  // Public Product detail by slug or numeric ID (supports permanent QR links)
  app.get('/api/products/:identifier', (req, res) => {
    const idParam = req.params.identifier;
    const isNumeric = /^\d+$/.test(idParam);
    const row = (
      isNumeric
        ? db.prepare('SELECT * FROM products WHERE id = ?').get(Number(idParam))
        : db.prepare('SELECT * FROM products WHERE slug = ?').get(idParam)
    ) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (req.query.qr === '1') {
      db.prepare('UPDATE products SET qr_scan_count = qr_scan_count + 1 WHERE id = ?').run(Number(row.id));
      row.qr_scan_count = Number(row.qr_scan_count || 0) + 1;
    }

    const reviews = db
      .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC')
      .all(Number(row.id));

    res.json({
      product: mapProductRow(row),
      reviews,
    });
  });

  // Public Submit Product Review
  app.post('/api/products/:id/reviews', (req, res) => {
    const productId = Number(req.params.id);
    const { customer_name, rating, comment } = req.body as {
      customer_name?: string;
      rating?: number;
      comment?: string;
    };

    if (!customer_name?.trim() || !comment?.trim() || !rating || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Name, rating (1-5), and comment are required.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!exists) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare('INSERT INTO reviews (product_id, customer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)').run(
      productId,
      customer_name.trim().slice(0, 80),
      Math.round(rating),
      comment.trim().slice(0, 1000),
      now
    );

    const agg = db.prepare('SELECT AVG(rating) as avgRating, COUNT(*) as cnt FROM reviews WHERE product_id = ?').get(productId) as {
      avgRating: number;
      cnt: number;
    };
    db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
      Math.round((agg.avgRating || 5) * 10) / 10,
      agg.cnt,
      productId
    );

    const reviews = db.prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC').all(productId);
    res.status(201).json({ reviews, rating: Math.round((agg.avgRating || 5) * 10) / 10, review_count: agg.cnt });
  });

  // Public Order Creation (supports Guest Checkout & Logged-In Customer)
  app.post('/api/orders', (req, res) => {
    const token = extractBearer(req);
    const customerId = token?.type === 'customer' ? token.sub : null;

    const {
      customer_name,
      phone,
      alt_phone,
      region,
      city,
      subcity,
      woreda,
      address_detail,
      instructions,
      payment_method,
      zone_id,
      items,
    } = req.body as {
      customer_name?: string;
      phone?: string;
      alt_phone?: string;
      region?: string;
      city?: string;
      subcity?: string;
      woreda?: string;
      address_detail?: string;
      instructions?: string;
      payment_method?: string;
      zone_id?: string;
      items?: Array<{ product_id: number; quantity: number; color?: string; size?: string }>;
    };

    if (!customer_name?.trim() || !phone?.trim() || !region?.trim() || !city?.trim() || !address_detail?.trim() || !payment_method?.trim()) {
      res.status(400).json({ error: 'Please complete all required customer and Ethiopian delivery fields.' });
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const siteRow = db.prepare('SELECT delivery_zones_json, payment_providers_json FROM site_settings WHERE id = 1').get() as {
      delivery_zones_json: string;
      payment_providers_json: string;
    };
    const zones = safeJsonParse<Array<{ id: string; region: string; city: string; fee_etb: number; active: boolean }>>(
      siteRow.delivery_zones_json,
      []
    );
    const providers = safeJsonParse<Array<{ id: string; name: string; enabled: boolean; configured: boolean }>>(
      siteRow.payment_providers_json,
      []
    );

    const selectedProvider = providers.find((p) => p.id === payment_method && p.enabled);
    if (!selectedProvider) {
      res.status(400).json({ error: 'Selected payment method is not currently enabled.' });
      return;
    }

    let deliveryFee = 200;
    const matchedZone = zones.find((z) => z.id === zone_id && z.active) || zones.find((z) => z.region === region && z.active);
    if (matchedZone) {
      deliveryFee = matchedZone.fee_etb;
    }

    const verifiedItems: Array<Record<string, unknown>> = [];
    let subtotal = 0;

    const placeOrderTx = db.transaction(() => {
      for (const reqItem of items) {
        const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
        const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(reqItem.product_id) as Record<string, unknown> | undefined;
        if (!prod) {
          throw new Error(`Product ID ${reqItem.product_id} is no longer available.`);
        }
        if (Number(prod.stock) < qty) {
          throw new Error(`Insufficient stock for ${String(prod.name_en)}. Available: ${Number(prod.stock)}.`);
        }

        db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(qty, Number(prod.id));
        const unitPrice = Number(prod.price_etb);
        subtotal += unitPrice * qty;
        const images = safeJsonParse<string[]>(String(prod.images_json || '[]'), []);

        verifiedItems.push({
          product_id: Number(prod.id),
          slug: String(prod.slug),
          sku: String(prod.sku),
          name_en: String(prod.name_en),
          name_am: String(prod.name_am),
          price_etb: unitPrice,
          quantity: qty,
          color: reqItem.color || '',
          size: reqItem.size || '',
          image: images[0] || '',
        });
      }

      const now = new Date().toISOString();
      const orderNumber = `MTV-${new Date().getFullYear().toString().slice(-2)}${String(Math.floor(100000 + Math.random() * 900000))}`;
      const paymentStatus =
        selectedProvider.id === 'cod'
          ? 'Cash on Delivery'
          : selectedProvider.configured
            ? 'Payment Initiated'
            : 'Pending Confirmation (Gateway Not Configured)';

      const initialHistory = [
        {
          status: 'Order Received',
          note: `Order placed via website (${selectedProvider.name}).`,
          timestamp: now,
        },
      ];

      const result = db
        .prepare(
          `INSERT INTO orders (
            order_number, customer_id, customer_name, phone, alt_phone, region, city,
            subcity, woreda, address_detail, instructions, payment_method, payment_status,
            status, subtotal_etb, delivery_fee_etb, total_etb, items_json, status_history_json,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Order Received', ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          customerId,
          customer_name.trim(),
          phone.trim(),
          (alt_phone || '').trim(),
          region.trim(),
          city.trim(),
          (subcity || '').trim(),
          (woreda || '').trim(),
          address_detail.trim(),
          (instructions || '').trim(),
          selectedProvider.name,
          paymentStatus,
          subtotal,
          deliveryFee,
          subtotal + deliveryFee,
          JSON.stringify(verifiedItems),
          JSON.stringify(initialHistory),
          now,
          now
        );

      return db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>;
    });

    try {
      const created = placeOrderTx();
      res.status(201).json({ order: mapOrderRow(created) });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to place order.' });
    }
  });

  // Public Secure Order Tracking (requires BOTH order_number AND matching phone)
  app.post('/api/orders/track', (req, res) => {
    const { order_number, phone } = req.body as { order_number?: string; phone?: string };
    if (!order_number?.trim() || !phone?.trim()) {
      res.status(400).json({ error: 'Both Order Number and Phone Number are required.' });
      return;
    }

    const row = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
      .get(order_number.trim()) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'No matching order found. Please verify your Order Number and Phone Number.' });
      return;
    }

    const cleanInput = normalizePhone(phone.trim());
    const cleanStored = normalizePhone(String(row.phone));
    const cleanAlt = normalizePhone(String(row.alt_phone || ''));
    if (cleanInput !== cleanStored && (cleanAlt === '' || cleanInput !== cleanAlt)) {
      res.status(404).json({ error: 'No matching order found. Please verify your Order Number and Phone Number.' });
      return;
    }

    const mapped = mapOrderRow(row);
    res.json({
      order: {
        order_number: mapped.order_number,
        status: mapped.status,
        payment_method: mapped.payment_method,
        payment_status: mapped.payment_status,
        region: mapped.region,
        city: mapped.city,
        subcity: mapped.subcity,
        subtotal_etb: mapped.subtotal_etb,
        delivery_fee_etb: mapped.delivery_fee_etb,
        total_etb: mapped.total_etb,
        items: mapped.items,
        status_history: mapped.status_history,
        created_at: mapped.created_at,
        updated_at: mapped.updated_at,
      },
    });
  });

  // Public Contact Form submission
  app.post('/api/contact', (req, res) => {
    const { name, phone, email, subject, message } = req.body as {
      name?: string;
      phone?: string;
      email?: string;
      subject?: string;
      message?: string;
    };

    if (!name?.trim() || !phone?.trim() || !message?.trim()) {
      res.status(400).json({ error: 'Name, phone number, and message are required.' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare('INSERT INTO contact_messages (name, phone, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      name.trim(),
      phone.trim(),
      (email || '').trim(),
      (subject || 'General Inquiry').trim(),
      message.trim(),
      'New',
      now
    );

    res.status(201).json({ success: true });
  });

  // Customer Auth Routes
  app.post('/api/auth/register', (req, res) => {
    const { name, phone, email, password } = req.body as {
      name?: string;
      phone?: string;
      email?: string;
      password?: string;
    };

    if (!name?.trim() || !phone?.trim() || !password || password.length < 6) {
      res.status(400).json({ error: 'Name, phone number, and password (min 6 characters) are required.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM customers WHERE phone = ?').get(phone.trim());
    if (existing) {
      res.status(409).json({ error: 'An account with this phone number already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const result = db
      .prepare('INSERT INTO customers (name, phone, email, password_hash, saved_addresses_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(name.trim(), phone.trim(), (email || '').trim(), hashPassword(password), '[]', now);

    const customerId = Number(result.lastInsertRowid);
    const token = signToken({ sub: customerId, type: 'customer', name: name.trim() });
    res.status(201).json({
      token,
      user: { id: customerId, name: name.trim(), phone: phone.trim(), email: (email || '').trim(), saved_addresses: [], created_at: now },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { phone, password } = req.body as { phone?: string; password?: string };
    if (!phone?.trim() || !password) {
      res.status(400).json({ error: 'Phone number and password are required.' });
      return;
    }

    const row = db.prepare('SELECT * FROM customers WHERE phone = ?').get(phone.trim()) as Record<string, unknown> | undefined;
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid phone number or password.' });
      return;
    }

    const token = signToken({ sub: Number(row.id), type: 'customer', name: String(row.name) });
    res.json({
      token,
      user: {
        id: Number(row.id),
        name: String(row.name),
        phone: String(row.phone),
        email: String(row.email || ''),
        saved_addresses: safeJsonParse(String(row.saved_addresses_json || '[]'), []),
        created_at: String(row.created_at),
      },
    });
  });

  app.get('/api/auth/me', requireCustomer, (req, res) => {
    const authUser = (req as Request & { authUser: TokenPayload }).authUser;
    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(authUser.sub) as Record<string, unknown> | undefined;
    if (!row) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const orders = db
      .prepare('SELECT * FROM orders WHERE customer_id = ? OR phone = ? ORDER BY id DESC')
      .all(Number(row.id), String(row.phone)) as Record<string, unknown>[];

    res.json({
      user: {
        id: Number(row.id),
        name: String(row.name),
        phone: String(row.phone),
        email: String(row.email || ''),
        saved_addresses: safeJsonParse(String(row.saved_addresses_json || '[]'), []),
        created_at: String(row.created_at),
      },
      orders: orders.map(mapOrderRow),
    });
  });

  app.put('/api/auth/profile', requireCustomer, (req, res) => {
    const authUser = (req as Request & { authUser: TokenPayload }).authUser;
    const { name, email, saved_addresses } = req.body as {
      name?: string;
      email?: string;
      saved_addresses?: unknown[];
    };
    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(authUser.sub) as Record<string, unknown> | undefined;
    if (!row) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    db.prepare('UPDATE customers SET name = ?, email = ?, saved_addresses_json = ? WHERE id = ?').run(
      name?.trim() || String(row.name),
      email !== undefined ? email.trim() : String(row.email || ''),
      saved_addresses !== undefined ? JSON.stringify(saved_addresses) : String(row.saved_addresses_json || '[]'),
      authUser.sub
    );
    const updated = db.prepare('SELECT * FROM customers WHERE id = ?').get(authUser.sub) as Record<string, unknown>;
    res.json({
      user: {
        id: Number(updated.id),
        name: String(updated.name),
        phone: String(updated.phone),
        email: String(updated.email || ''),
        saved_addresses: safeJsonParse(String(updated.saved_addresses_json || '[]'), []),
        created_at: String(updated.created_at),
      },
    });
  });

  app.put('/api/auth/password', requireCustomer, (req, res) => {
    const authUser = (req as Request & { authUser: TokenPayload }).authUser;
    const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'Current password and new password (min 6 chars) are required.' });
      return;
    }
    const row = db.prepare('SELECT password_hash FROM customers WHERE id = ?').get(authUser.sub) as { password_hash: string } | undefined;
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    db.prepare('UPDATE customers SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), authUser.sub);
    res.json({ success: true });
  });

  // Admin Authentication & First-Run Owner Claim Flow
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const ownerCount = (
      db
        .prepare("SELECT COUNT(*) as c FROM staff_users WHERE role IN ('Owner / Super Admin', 'Super Administrator') AND is_active = 1")
        .get() as { c: number }
    ).c;
    res.json({
      needsInitialSetup: !envPasscode && ownerCount === 0,
      envPasscodeConfigured: Boolean(envPasscode),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const ownerCount = (
      db
        .prepare("SELECT COUNT(*) as c FROM staff_users WHERE role IN ('Owner / Super Admin', 'Super Administrator')")
        .get() as { c: number }
    ).c;
    if (envPasscode || ownerCount > 0) {
      res.status(403).json({ error: 'Owner setup is already locked. Please sign in.' });
      return;
    }
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      res.status(400).json({ error: 'Name, email, and a password of at least 8 characters are required.' });
      return;
    }
    const now = new Date().toISOString();
    const ownerPerms = JSON.stringify(ADMIN_PERMISSIONS);
    const result = db
      .prepare('INSERT INTO staff_users (name, email, role, permissions_json, is_active, password_hash, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)')
      .run(name.trim(), email.trim().toLowerCase(), 'Owner / Super Admin', ownerPerms, hashPassword(password), now);
    const id = Number(result.lastInsertRowid);
    const token = signToken({ sub: id, type: 'staff', role: 'Owner / Super Admin', name: name.trim() });
    logAdminActivity({
      actorId: id,
      actorName: name.trim(),
      actorRole: 'Owner / Super Admin',
      action: 'OWNER_CLAIMED',
      target: email.trim().toLowerCase(),
      details: 'Initial Owner / Super Admin account claimed and activated.',
    });
    res.status(201).json({
      token,
      staff: {
        id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'Owner / Super Admin',
        permissions: [...ADMIN_PERMISSIONS],
        effective_permissions: [...ADMIN_PERMISSIONS],
        is_active: true,
        created_at: now,
      },
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode && password && password === envPasscode) {
      const token = signToken({ sub: 0, type: 'staff', role: 'Owner / Super Admin', name: 'Owner / Super Admin' });
      logAdminActivity({
        actorId: 0,
        actorName: 'Owner / Super Admin',
        actorRole: 'Owner / Super Admin',
        action: 'ADMIN_LOGIN',
        target: email || 'owner@merkatotv.et',
        details: 'Signed in with configured owner passcode.',
      });
      res.json({
        token,
        staff: {
          id: 0,
          name: 'Owner / Super Admin',
          email: email || 'owner@merkatotv.et',
          role: 'Owner / Super Admin',
          permissions: [...ADMIN_PERMISSIONS],
          effective_permissions: [...ADMIN_PERMISSIONS],
          is_active: true,
        },
      });
      return;
    }

    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const row = db.prepare('SELECT * FROM staff_users WHERE email = ?').get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    if (Number(row.is_active) !== 1) {
      res.status(403).json({ error: 'This administrator account has been deactivated by the Owner.' });
      return;
    }

    const role = normalizeAdminRole(String(row.role)) || 'Customer Support';
    const customPerms = safeJsonParse<string[]>(String(row.permissions_json || '[]'), []);
    const effective = getEffectivePermissions(role, customPerms);
    const token = signToken({
      sub: Number(row.id),
      type: 'staff',
      role,
      name: String(row.name),
    });

    logAdminActivity({
      actorId: Number(row.id),
      actorName: String(row.name),
      actorRole: role,
      action: 'ADMIN_LOGIN',
      target: String(row.email),
      details: `Signed in to Admin Dashboard (${role}).`,
    });

    res.json({
      token,
      staff: {
        id: Number(row.id),
        name: String(row.name),
        email: String(row.email),
        role,
        permissions: customPerms,
        effective_permissions: effective,
        is_active: true,
        created_at: String(row.created_at),
      },
    });
  });

  // Server-verified session inspection (never trusts frontend role state)
  app.get('/api/admin/me', requireStaff(), (req, res) => {
    const staffCtx = (req as Request & { staffContext: VerifiedStaffContext }).staffContext;
    res.json({
      staff: {
        id: staffCtx.id,
        name: staffCtx.name,
        email: staffCtx.email,
        role: staffCtx.role,
        permissions: staffCtx.permissions,
        effective_permissions: staffCtx.effectivePermissions,
        is_active: true,
      },
    });
  });

  function buildAdminDashboardPayload() {
    const orders = (db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Record<string, unknown>[]).map(mapOrderRow);
    const products = (db.prepare('SELECT * FROM products ORDER BY id DESC').all() as Record<string, unknown>[]).map(mapProductRow);
    const customers = db.prepare('SELECT id, name, phone, email, saved_addresses_json, created_at FROM customers ORDER BY id DESC').all();
    const staffRows = db.prepare('SELECT id, name, email, role, permissions_json, is_active, created_at FROM staff_users ORDER BY id ASC').all() as Record<string, unknown>[];
    const staff = staffRows.map((s) => {
      const norm = normalizeAdminRole(String(s.role)) || String(s.role);
      const customPerms = safeJsonParse<string[]>(String(s.permissions_json || '[]'), []);
      return {
        id: Number(s.id),
        name: String(s.name),
        email: String(s.email),
        role: norm,
        permissions: customPerms,
        effective_permissions: getEffectivePermissions(norm, customPerms),
        is_active: Number(s.is_active) === 1,
        created_at: String(s.created_at),
      };
    });
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
    const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all() as Record<string, unknown>[];
    const reviews = db
      .prepare(
        `SELECT r.*, p.name_en as product_name
         FROM reviews r
         LEFT JOIN products p ON p.id = r.product_id
         ORDER BY r.id DESC`
      )
      .all();
    const slides = (db.prepare('SELECT * FROM hero_slides ORDER BY id ASC').all() as Record<string, unknown>[]).map((s) => ({ ...s, active: Boolean(s.active) }));
    const siteRow = db.prepare('SELECT delivery_zones_json, payment_providers_json FROM site_settings WHERE id = 1').get() as
      | { delivery_zones_json: string; payment_providers_json: string }
      | undefined;
    const deliveryZones = safeJsonParse<unknown[]>(siteRow?.delivery_zones_json, []);
    const paymentProviders = safeJsonParse<unknown[]>(siteRow?.payment_providers_json, []);
    const activityLogs = db.prepare('SELECT * FROM admin_activity_logs ORDER BY id DESC LIMIT 20').all() as Record<string, unknown>[];

    const todayStr = new Date().toISOString().slice(0, 10);
    const nonCancelledOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = nonCancelledOrders.reduce((acc, o) => acc + o.total_etb, 0);
    const todaysRevenue = nonCancelledOrders
      .filter((o) => String(o.created_at).slice(0, 10) === todayStr)
      .reduce((acc, o) => acc + o.total_etb, 0);
    const pendingOrders = orders.filter((o) =>
      ['Order Received', 'Order Confirmed', 'Preparing Order', 'Out for Delivery'].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const lowStockProducts = products.filter((p) => p.stock <= 10);
    const totalQrScans = products.reduce((acc, p) => acc + (p.qr_scan_count || 0), 0);

    // Real Best-Selling Products derived strictly from non-cancelled order items
    const salesByProduct = new Map<number, { product_id: number; name_en: string; sku: string; units_sold: number; revenue_etb: number; stock: number }>();
    for (const order of nonCancelledOrders) {
      for (const item of order.items as Array<{ product_id: number; name_en: string; sku: string; price_etb: number; quantity: number }>) {
        const current = salesByProduct.get(item.product_id) || {
          product_id: item.product_id,
          name_en: item.name_en,
          sku: item.sku,
          units_sold: 0,
          revenue_etb: 0,
          stock: products.find((p) => p.id === item.product_id)?.stock ?? 0,
        };
        current.units_sold += Number(item.quantity || 0);
        current.revenue_etb += Number(item.price_etb || 0) * Number(item.quantity || 0);
        salesByProduct.set(item.product_id, current);
      }
    }
    const bestSellingProducts = Array.from(salesByProduct.values())
      .sort((a, b) => b.units_sold - a.units_sold || b.revenue_etb - a.revenue_etb)
      .slice(0, 6);

    // Real 14-day revenue & orders series from database
    const dailyMap = new Map<string, { date: string; revenue_etb: number; orders_count: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      dailyMap.set(d, { date: d, revenue_etb: 0, orders_count: 0 });
    }
    for (const o of nonCancelledOrders) {
      const dayKey = String(o.created_at).slice(0, 10);
      const entry = dailyMap.get(dayKey);
      if (entry) {
        entry.revenue_etb += o.total_etb;
        entry.orders_count += 1;
      }
    }

    const orderStatusCounts = [
      'Order Received',
      'Order Confirmed',
      'Preparing Order',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ].map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));

    // Real recent activity feed (orders + inquiries + admin audit logs)
    const recentActivity = [
      ...orders.slice(0, 8).map((o) => ({
        id: `ord-${o.id}`,
        type: 'order' as const,
        title: `Order ${o.order_number} · ${o.status}`,
        subtitle: `${o.customer_name} (${o.city}) · ETB ${Math.round(o.total_etb).toLocaleString('en-US')}`,
        timestamp: o.created_at,
      })),
      ...messages.slice(0, 6).map((m) => ({
        id: `msg-${m.id}`,
        type: 'inquiry' as const,
        title: `Support Inquiry · ${String(m.subject)}`,
        subtitle: `${String(m.name)} (${String(m.phone)})`,
        timestamp: String(m.created_at),
      })),
      ...activityLogs.slice(0, 8).map((l) => ({
        id: `log-${l.id}`,
        type: 'admin' as const,
        title: `${String(l.action)} · ${String(l.actor_name)}`,
        subtitle: String(l.details || l.target),
        timestamp: String(l.created_at),
      })),
    ]
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
      .slice(0, 12);

    return {
      metrics: {
        total_sales_etb: totalSales,
        todays_revenue_etb: todaysRevenue,
        total_orders: orders.length,
        pending_orders: pendingOrders,
        completed_orders: completedOrders,
        total_customers: customers.length,
        total_products: products.length,
        low_stock_count: lowStockProducts.length,
        total_qr_scans: totalQrScans,
      },
      charts: {
        daily_sales: Array.from(dailyMap.values()),
        order_status_breakdown: orderStatusCounts,
      },
      best_selling_products: bestSellingProducts,
      low_stock_products: lowStockProducts.slice(0, 8),
      recent_activity: recentActivity,
      module_counts: {
        products: products.length,
        categories: categories.length,
        orders: orders.length,
        customers: customers.length,
        low_stock: lowStockProducts.length,
        qr_scans: totalQrScans,
        promotions: slides.length,
        delivery_zones: deliveryZones.length,
        payment_providers: paymentProviders.length,
        staff: staff.length,
        messages: messages.length,
        reviews: reviews.length,
      },
      categories,
      orders,
      products,
      customers,
      staff,
      messages,
      reviews,
      hero_slides: slides,
    };
  }

  // Protected Admin Overview & Analytics (all 7 verified admin roles have dashboard.view)
  app.get(
    ['/api/admin/dashboard', '/api/admin/overview'],
    requireStaff([...ADMIN_ROLES], ['dashboard.view']),
    (_req, res) => {
      res.json(buildAdminDashboardPayload());
    }
  );

  // Admin Product CRUD + Automatic QR Generation
  app.post('/api/admin/products', requireStaff(['Product Manager']), (req, res) => {
    const body = req.body as Record<string, unknown>;
    const nameEn = String(body.name_en || '').trim();
    const nameAm = String(body.name_am || nameEn).trim();
    const sku = String(body.sku || `MTV-${Math.floor(1000 + Math.random() * 9000)}`).trim();
    const priceEtb = Number(body.price_etb || 0);

    if (!nameEn || priceEtb <= 0) {
      res.status(400).json({ error: 'Product name and valid ETB price are required.' });
      return;
    }

    let slug = slugify(String(body.slug || nameEn));
    const slugCollision = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
    if (slugCollision) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO products (
          slug, sku, name_en, name_am, brand, category_slug, price_etb, original_price_etb,
          stock, description_en, description_am, specs_json, benefits_json, colors_json, sizes_json,
          warranty_en, warranty_am, images_json, video_url, is_featured, is_bestseller,
          is_tv_featured, tv_program_note, is_deal, deal_expires_at, rating, review_count,
          is_demo, qr_token, qr_scan_count, qr_generated_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, ?, 0, ?, ?, ?)`
      )
      .run(
        slug,
        sku,
        nameEn,
        nameAm,
        String(body.brand || 'Merkato Select'),
        String(body.category_slug || 'other-products'),
        priceEtb,
        body.original_price_etb ? Number(body.original_price_etb) : null,
        Number(body.stock ?? 10),
        String(body.description_en || ''),
        String(body.description_am || ''),
        JSON.stringify(body.specs || []),
        JSON.stringify({ en: body.benefits_en || [], am: body.benefits_am || [] }),
        JSON.stringify(body.colors || []),
        JSON.stringify(body.sizes || []),
        String(body.warranty_en || ''),
        String(body.warranty_am || ''),
        JSON.stringify(Array.isArray(body.images) && body.images.length > 0 ? body.images : ['/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg']),
        String(body.video_url || ''),
        body.is_featured ? 1 : 0,
        body.is_bestseller ? 1 : 0,
        body.is_tv_featured ? 1 : 0,
        String(body.tv_program_note || ''),
        body.is_deal ? 1 : 0,
        body.deal_expires_at ? String(body.deal_expires_at) : null,
        body.is_demo ? 1 : 0,
        crypto.randomUUID(),
        now,
        now,
        now
      );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ product: mapProductRow(created) });
  });

  app.put('/api/admin/products/:id', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const now = new Date().toISOString();

    // Preserve permanent slug by default so printed/broadcast QR codes keep working!
    db.prepare(
      `UPDATE products SET
        sku = ?, name_en = ?, name_am = ?, brand = ?, category_slug = ?,
        price_etb = ?, original_price_etb = ?, stock = ?,
        description_en = ?, description_am = ?, specs_json = ?, benefits_json = ?,
        colors_json = ?, sizes_json = ?, warranty_en = ?, warranty_am = ?,
        images_json = ?, video_url = ?, is_featured = ?, is_bestseller = ?,
        is_tv_featured = ?, tv_program_note = ?, is_deal = ?, deal_expires_at = ?,
        is_demo = ?, updated_at = ?
      WHERE id = ?`
    ).run(
      String(body.sku ?? existing.sku),
      String(body.name_en ?? existing.name_en),
      String(body.name_am ?? existing.name_am),
      String(body.brand ?? existing.brand),
      String(body.category_slug ?? existing.category_slug),
      Number(body.price_etb ?? existing.price_etb),
      body.original_price_etb !== undefined ? (body.original_price_etb ? Number(body.original_price_etb) : null) : existing.original_price_etb,
      Number(body.stock ?? existing.stock),
      String(body.description_en ?? existing.description_en),
      String(body.description_am ?? existing.description_am),
      body.specs !== undefined ? JSON.stringify(body.specs) : String(existing.specs_json),
      body.benefits_en !== undefined || body.benefits_am !== undefined
        ? JSON.stringify({ en: body.benefits_en || [], am: body.benefits_am || [] })
        : String(existing.benefits_json),
      body.colors !== undefined ? JSON.stringify(body.colors) : String(existing.colors_json),
      body.sizes !== undefined ? JSON.stringify(body.sizes) : String(existing.sizes_json),
      String(body.warranty_en ?? existing.warranty_en),
      String(body.warranty_am ?? existing.warranty_am),
      body.images !== undefined ? JSON.stringify(body.images) : String(existing.images_json),
      String(body.video_url ?? existing.video_url),
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : Number(existing.is_featured),
      body.is_bestseller !== undefined ? (body.is_bestseller ? 1 : 0) : Number(existing.is_bestseller),
      body.is_tv_featured !== undefined ? (body.is_tv_featured ? 1 : 0) : Number(existing.is_tv_featured),
      String(body.tv_program_note ?? existing.tv_program_note),
      body.is_deal !== undefined ? (body.is_deal ? 1 : 0) : Number(existing.is_deal),
      body.deal_expires_at !== undefined ? (body.deal_expires_at ? String(body.deal_expires_at) : null) : existing.deal_expires_at,
      body.is_demo !== undefined ? (body.is_demo ? 1 : 0) : Number(existing.is_demo),
      now,
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ product: mapProductRow(updated) });
  });

  app.post('/api/admin/products/:id/regenerate-qr', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const now = new Date().toISOString();
    const newToken = crypto.randomUUID();
    const info = db.prepare('UPDATE products SET qr_token = ?, qr_generated_at = ? WHERE id = ?').run(newToken, now, id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ product: mapProductRow(updated) });
  });

  app.delete('/api/admin/products/:id', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ success: true });
  });

  // Admin Order Status Update
  app.put('/api/admin/orders/:id', requireStaff(['Order Manager', 'Customer Support']), (req, res) => {
    const id = Number(req.params.id);
    const { status, payment_status, note } = req.body as { status?: string; payment_status?: string; note?: string };
    const allowedStatuses = ['Order Received', 'Order Confirmed', 'Preparing Order', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!row) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const nextStatus = status && allowedStatuses.includes(status) ? status : String(row.status);
    const nextPayment = payment_status || String(row.payment_status);
    const now = new Date().toISOString();
    const history = safeJsonParse<Array<{ status: string; note: string; timestamp: string }>>(String(row.status_history_json), []);
    if (nextStatus !== String(row.status) || note) {
      history.push({
        status: nextStatus,
        note: note || `Status updated to ${nextStatus}`,
        timestamp: now,
      });
    }

    db.prepare('UPDATE orders SET status = ?, payment_status = ?, status_history_json = ?, updated_at = ? WHERE id = ?').run(
      nextStatus,
      nextPayment,
      JSON.stringify(history),
      now,
      id
    );
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ order: mapOrderRow(updated) });
  });

  // Admin Live TV Settings Update
  app.put('/api/admin/tv-settings', requireStaff(['Product Manager']), (req, res) => {
    const b = req.body as Record<string, unknown>;
    db.prepare(
      `UPDATE tv_settings SET
        stream_url = ?, program_title_en = ?, program_title_am = ?,
        presenter_name = ?, presenter_title = ?, featured_product_id = ?,
        is_live = ?, schedule_json = ?, recorded_programs_json = ?
      WHERE id = 1`
    ).run(
      String(b.stream_url || '').trim(),
      String(b.program_title_en || ''),
      String(b.program_title_am || ''),
      String(b.presenter_name || ''),
      String(b.presenter_title || ''),
      b.featured_product_id ? Number(b.featured_product_id) : null,
      b.is_live ? 1 : 0,
      JSON.stringify(b.schedule || []),
      JSON.stringify(b.recorded_programs || [])
    );
    res.json({ success: true });
  });

  // Admin Categories CRUD
  app.post('/api/admin/categories', requireStaff(['Product Manager']), (req, res) => {
    const b = req.body as Record<string, unknown>;
    const nameEn = String(b.name_en || '').trim();
    if (!nameEn) {
      res.status(400).json({ error: 'Category English name is required.' });
      return;
    }
    let slug = slugify(String(b.slug || nameEn));
    const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }
    const info = db
      .prepare('INSERT INTO categories (slug, name_en, name_am, icon, image, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
      .run(
        slug,
        nameEn,
        String(b.name_am || nameEn).trim(),
        String(b.icon || 'Package').trim(),
        String(b.image || '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg').trim(),
        Number(b.sort_order ?? 99)
      );
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ category: created });
  });

  app.put('/api/admin/categories/:id', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    db.prepare('UPDATE categories SET name_en = ?, name_am = ?, icon = ?, image = ?, sort_order = ? WHERE id = ?').run(
      String(b.name_en ?? existing.name_en).trim(),
      String(b.name_am ?? existing.name_am).trim(),
      String(b.icon ?? existing.icon).trim(),
      String(b.image ?? existing.image).trim(),
      Number(b.sort_order ?? existing.sort_order),
      id
    );
    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json({ category: updated });
  });

  app.delete('/api/admin/categories/:id', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ success: true });
  });

  // Admin Hero Banner / Promotions Management
  app.post('/api/admin/slides', requireStaff(['Product Manager']), (req, res) => {
    const b = req.body as Record<string, unknown>;
    const info = db
      .prepare(
        `INSERT INTO hero_slides (title_en, title_am, subtitle_en, subtitle_am, badge_en, badge_am, image, cta_label_en, cta_label_am, cta_link, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.title_en || 'New Promotion'),
        String(b.title_am || 'አዲስ ቅናሽ'),
        String(b.subtitle_en || ''),
        String(b.subtitle_am || ''),
        String(b.badge_en || 'Special Offer'),
        String(b.badge_am || 'ልዩ ቅናሽ'),
        String(b.image || '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg'),
        String(b.cta_label_en || 'Shop Now'),
        String(b.cta_label_am || 'አሁን ይዘዙ'),
        String(b.cta_link || '/deals'),
        b.active !== false ? 1 : 0
      );
    const created = db.prepare('SELECT * FROM hero_slides WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ slide: { ...created, active: Boolean(created.active) } });
  });

  app.put('/api/admin/slides/:id', requireStaff(['Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM hero_slides WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Banner slide not found.' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    db.prepare(
      `UPDATE hero_slides SET
        title_en = ?, title_am = ?, subtitle_en = ?, subtitle_am = ?,
        badge_en = ?, badge_am = ?, image = ?,
        cta_label_en = ?, cta_label_am = ?, cta_link = ?, active = ?
      WHERE id = ?`
    ).run(
      String(b.title_en ?? existing.title_en),
      String(b.title_am ?? existing.title_am),
      String(b.subtitle_en ?? existing.subtitle_en),
      String(b.subtitle_am ?? existing.subtitle_am),
      String(b.badge_en ?? existing.badge_en),
      String(b.badge_am ?? existing.badge_am),
      String(b.image ?? existing.image),
      String(b.cta_label_en ?? existing.cta_label_en),
      String(b.cta_label_am ?? existing.cta_label_am),
      String(b.cta_link ?? existing.cta_link),
      b.active !== undefined ? (b.active ? 1 : 0) : Number(existing.active),
      id
    );
    const updated = db.prepare('SELECT * FROM hero_slides WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ slide: { ...updated, active: Boolean(updated.active) } });
  });

  app.delete('/api/admin/slides/:id', requireStaff(['Product Manager']), (req, res) => {
    db.prepare('DELETE FROM hero_slides WHERE id = ?').run(Number(req.params.id));
    res.json({ success: true });
  });

  // Admin Site Settings (Domain for QR Codes, Contact Info, Delivery Zones, Payment Toggles, Logo, CMS Pages, Social, Announcement)
  app.put('/api/admin/site-settings', requireStaff([]), (req, res) => {
    const b = req.body as Record<string, unknown>;
    const current = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
    db.prepare(
      `UPDATE site_settings SET
        production_domain = ?, business_phone = ?, whatsapp_number = ?, email = ?,
        address_en = ?, address_am = ?, hours_en = ?, hours_am = ?,
        logo_data_url = ?, delivery_zones_json = ?, payment_providers_json = ?,
        social_links_json = ?, announcement_bar_json = ?, page_content_json = ?
      WHERE id = 1`
    ).run(
      String(b.production_domain ?? current.production_domain ?? 'https://merkatotv.et').replace(/\/+$/, ''),
      String(b.business_phone ?? current.business_phone ?? ''),
      String(b.whatsapp_number ?? current.whatsapp_number ?? ''),
      String(b.email ?? current.email ?? ''),
      String(b.address_en ?? current.address_en ?? ''),
      String(b.address_am ?? current.address_am ?? ''),
      String(b.hours_en ?? current.hours_en ?? ''),
      String(b.hours_am ?? current.hours_am ?? ''),
      String(b.logo_data_url ?? current.logo_data_url ?? ''),
      b.delivery_zones !== undefined ? JSON.stringify(b.delivery_zones) : String(current.delivery_zones_json || '[]'),
      b.payment_providers !== undefined ? JSON.stringify(b.payment_providers) : String(current.payment_providers_json || '[]'),
      b.social_links !== undefined ? JSON.stringify(b.social_links) : String(current.social_links_json || '{}'),
      b.announcement_bar !== undefined ? JSON.stringify(b.announcement_bar) : String(current.announcement_bar_json || '{}'),
      b.page_content !== undefined ? JSON.stringify(b.page_content) : String(current.page_content_json || '{}')
    );
    res.json({ success: true });
  });

  // Admin Staff Role Management (Strictly Owner / Super Admin only, verified in DB)
  app.post('/api/admin/staff', requireOwnerOnly, (req, res) => {
    const staffCtx = (req as Request & { staffContext: VerifiedStaffContext }).staffContext;
    const { name, email, role, password, permissions } = req.body as {
      name?: string;
      email?: string;
      role?: string;
      password?: string;
      permissions?: string[];
    };
    const normRole = normalizeAdminRole(role);
    if (!name?.trim() || !email?.trim() || !password || password.length < 8 || !normRole) {
      res.status(400).json({ error: 'Valid name, email, valid admin role, and 8+ character password are required.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM staff_users WHERE email = ?').get(email.trim().toLowerCase());
    if (existing) {
      res.status(409).json({ error: 'Staff email already exists.' });
      return;
    }
    const sanitizedPerms = Array.isArray(permissions)
      ? permissions.filter((p) => (ADMIN_PERMISSIONS as readonly string[]).includes(p) && (normRole === 'Owner / Super Admin' || p !== 'staff.manage'))
      : [];
    const now = new Date().toISOString();
    const info = db
      .prepare('INSERT INTO staff_users (name, email, role, permissions_json, is_active, password_hash, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)')
      .run(name.trim(), email.trim().toLowerCase(), normRole, JSON.stringify(sanitizedPerms), hashPassword(password), now);
    const id = Number(info.lastInsertRowid);
    logAdminActivity({
      actorId: staffCtx.id,
      actorName: staffCtx.name,
      actorRole: staffCtx.role,
      action: 'STAFF_CREATED',
      target: email.trim().toLowerCase(),
      details: `Assigned role ${normRole} to ${name.trim()}.`,
    });
    res.status(201).json({
      staff: {
        id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: normRole,
        permissions: sanitizedPerms,
        effective_permissions: getEffectivePermissions(normRole, sanitizedPerms),
        is_active: true,
        created_at: now,
      },
    });
  });

  app.put('/api/admin/staff/:id', requireOwnerOnly, (req, res) => {
    const id = Number(req.params.id);
    const staffCtx = (req as Request & { staffContext: VerifiedStaffContext }).staffContext;
    const existing = db.prepare('SELECT * FROM staff_users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Staff member not found.' });
      return;
    }
    const { role, permissions, is_active } = req.body as {
      role?: string;
      permissions?: string[];
      is_active?: boolean;
    };
    const nextRole = role ? normalizeAdminRole(role) : normalizeAdminRole(String(existing.role));
    if (!nextRole) {
      res.status(400).json({ error: 'Invalid role specified.' });
      return;
    }
    if (staffCtx.id === id && is_active === false) {
      res.status(400).json({ error: 'You cannot deactivate your own active owner account.' });
      return;
    }
    const nextPerms =
      permissions !== undefined
        ? permissions.filter((p) => (ADMIN_PERMISSIONS as readonly string[]).includes(p) && (nextRole === 'Owner / Super Admin' || p !== 'staff.manage'))
        : safeJsonParse<string[]>(String(existing.permissions_json || '[]'), []);
    const nextActive = is_active !== undefined ? (is_active ? 1 : 0) : Number(existing.is_active);

    db.prepare('UPDATE staff_users SET role = ?, permissions_json = ?, is_active = ? WHERE id = ?').run(
      nextRole,
      JSON.stringify(nextPerms),
      nextActive,
      id
    );
    logAdminActivity({
      actorId: staffCtx.id,
      actorName: staffCtx.name,
      actorRole: staffCtx.role,
      action: 'STAFF_UPDATED',
      target: String(existing.email),
      details: `Updated role (${nextRole}) / active (${Boolean(nextActive)}).`,
    });
    res.json({
      staff: {
        id,
        name: String(existing.name),
        email: String(existing.email),
        role: nextRole,
        permissions: nextPerms,
        effective_permissions: getEffectivePermissions(nextRole, nextPerms),
        is_active: Boolean(nextActive),
        created_at: String(existing.created_at),
      },
    });
  });

  app.delete('/api/admin/staff/:id', requireOwnerOnly, (req, res) => {
    const id = Number(req.params.id);
    const staffCtx = (req as Request & { staffContext: VerifiedStaffContext }).staffContext;
    if (staffCtx.id === id) {
      res.status(400).json({ error: 'You cannot remove your own active owner account.' });
      return;
    }
    const target = db.prepare('SELECT email, name FROM staff_users WHERE id = ?').get(id) as { email: string; name: string } | undefined;
    db.prepare('DELETE FROM staff_users WHERE id = ?').run(id);
    if (target) {
      logAdminActivity({
        actorId: staffCtx.id,
        actorName: staffCtx.name,
        actorRole: staffCtx.role,
        action: 'STAFF_REMOVED',
        target: target.email,
        details: `Removed administrator account ${target.name}.`,
      });
    }
    res.json({ success: true });
  });

  app.put('/api/admin/messages/:id', requireStaff(['Customer Support']), (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body as { status?: string };
    db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status || 'Resolved', id);
    res.json({ success: true });
  });

  app.delete('/api/admin/messages/:id', requireStaff(['Customer Support']), (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.delete('/api/admin/reviews/:id', requireStaff(['Customer Support', 'Product Manager']), (req, res) => {
    const id = Number(req.params.id);
    const review = db.prepare('SELECT product_id FROM reviews WHERE id = ?').get(id) as { product_id: number } | undefined;
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
    const agg = db.prepare('SELECT AVG(rating) as avgRating, COUNT(*) as cnt FROM reviews WHERE product_id = ?').get(review.product_id) as {
      avgRating: number | null;
      cnt: number;
    };
    db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
      agg.cnt > 0 ? Math.round((agg.avgRating || 5) * 10) / 10 : 5.0,
      agg.cnt,
      review.product_id
    );
    res.json({ success: true });
  });

  // Vite Dev Middleware or Production Static Hosting (Separate Admin Website entry + Main Storefront entry)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      if (
        req.method === 'GET' &&
        (req.path === '/admin' || req.path.startsWith('/admin/')) &&
        !req.path.includes('.')
      ) {
        try {
          const adminHtmlPath = path.resolve(process.cwd(), 'admin.html');
          const rawHtml = fs.readFileSync(adminHtmlPath, 'utf-8');
          const html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
          return;
        } catch (err) {
          vite.ssrFixStacktrace(err as Error);
          next(err);
          return;
        }
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(['/admin', '/admin/*'], (_req, res) => {
      const adminFile = path.join(distDir, 'admin.html');
      if (fs.existsSync(adminFile)) {
        res.sendFile(adminFile);
      } else {
        res.status(404).send('Admin build output missing. Run npm run build.');
      }
    });
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Merkato TV Shopping server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
