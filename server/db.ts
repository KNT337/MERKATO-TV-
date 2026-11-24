import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'merkato.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHash] = parts;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_am TEXT NOT NULL,
      icon TEXT NOT NULL,
      image TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_am TEXT NOT NULL,
      brand TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      price_etb REAL NOT NULL,
      original_price_etb REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      description_en TEXT NOT NULL,
      description_am TEXT NOT NULL,
      specs_json TEXT NOT NULL DEFAULT '[]',
      benefits_json TEXT NOT NULL DEFAULT '{"en":[],"am":[]}',
      colors_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '[]',
      warranty_en TEXT NOT NULL DEFAULT '',
      warranty_am TEXT NOT NULL DEFAULT '',
      images_json TEXT NOT NULL DEFAULT '[]',
      video_url TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_tv_featured INTEGER NOT NULL DEFAULT 0,
      tv_program_note TEXT NOT NULL DEFAULT '',
      is_deal INTEGER NOT NULL DEFAULT 0,
      deal_expires_at TEXT,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      qr_token TEXT NOT NULL,
      qr_scan_count INTEGER NOT NULL DEFAULT 0,
      qr_generated_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      saved_addresses_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      alt_phone TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      subcity TEXT NOT NULL DEFAULT '',
      woreda TEXT NOT NULL DEFAULT '',
      address_detail TEXT NOT NULL,
      instructions TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      status TEXT NOT NULL DEFAULT 'Order Received',
      subtotal_etb REAL NOT NULL,
      delivery_fee_etb REAL NOT NULL,
      total_etb REAL NOT NULL,
      items_json TEXT NOT NULL,
      status_history_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tv_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      stream_url TEXT NOT NULL DEFAULT '',
      program_title_en TEXT NOT NULL,
      program_title_am TEXT NOT NULL,
      presenter_name TEXT NOT NULL,
      presenter_title TEXT NOT NULL,
      featured_product_id INTEGER,
      is_live INTEGER NOT NULL DEFAULT 0,
      schedule_json TEXT NOT NULL DEFAULT '[]',
      recorded_programs_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS hero_slides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title_en TEXT NOT NULL,
      title_am TEXT NOT NULL,
      subtitle_en TEXT NOT NULL,
      subtitle_am TEXT NOT NULL,
      badge_en TEXT NOT NULL,
      badge_am TEXT NOT NULL,
      image TEXT NOT NULL,
      cta_label_en TEXT NOT NULL,
      cta_label_am TEXT NOT NULL,
      cta_link TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      production_domain TEXT NOT NULL,
      business_phone TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT NOT NULL,
      address_en TEXT NOT NULL,
      address_am TEXT NOT NULL,
      hours_en TEXT NOT NULL,
      hours_am TEXT NOT NULL,
      logo_data_url TEXT NOT NULL DEFAULT '',
      delivery_zones_json TEXT NOT NULL DEFAULT '[]',
      payment_providers_json TEXT NOT NULL DEFAULT '[]',
      social_links_json TEXT NOT NULL DEFAULT '{}',
      announcement_bar_json TEXT NOT NULL DEFAULT '{}',
      page_content_json TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS staff_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      permissions_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL
    );
  `);

  // Ensure newer CMS columns exist on pre-existing databases
  const cols = db.prepare("PRAGMA table_info('site_settings')").all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('social_links_json')) {
    db.exec("ALTER TABLE site_settings ADD COLUMN social_links_json TEXT NOT NULL DEFAULT '{}'");
  }
  if (!colNames.has('announcement_bar_json')) {
    db.exec("ALTER TABLE site_settings ADD COLUMN announcement_bar_json TEXT NOT NULL DEFAULT '{}'");
  }
  if (!colNames.has('page_content_json')) {
    db.exec("ALTER TABLE site_settings ADD COLUMN page_content_json TEXT NOT NULL DEFAULT '{}'");
  }

  // Ensure newer RBAC columns exist on pre-existing staff_users databases
  const staffCols = db.prepare("PRAGMA table_info('staff_users')").all() as Array<{ name: string }>;
  const staffColNames = new Set(staffCols.map((c) => c.name));
  if (!staffColNames.has('permissions_json')) {
    db.exec("ALTER TABLE staff_users ADD COLUMN permissions_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!staffColNames.has('is_active')) {
    db.exec("ALTER TABLE staff_users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1");
  }
  db.prepare("UPDATE staff_users SET role = 'Owner / Super Admin' WHERE role = 'Super Administrator'").run();

  seedInitialData();
}

function seedInitialData() {
  const catCount = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (slug, name_en, name_am, icon, image, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const categories = [
      ['electronics', 'Electronics', 'ኤሌክትሮኒክስ', 'Tv', '/src/assets/images/product_4k_smart_tv_1795435029166.jpg', 1],
      ['home-appliances', 'Home Appliances', 'የቤት መገልገያዎች', 'Plug', '/src/assets/images/product_buna_espresso_maker_1795435029016.jpg', 2],
      ['kitchen-dining', 'Kitchen & Dining', 'ወጥ ቤት እና መመገቢያ', 'UtensilsCrossed', '/src/assets/images/product_ceramic_cookware_set_1795435029393.jpg', 3],
      ['home-living', 'Home & Living', 'ቤት እና ኑሮ', 'Sofa', '/src/assets/images/product_habesha_cotton_throw_1795435029783.jpg', 4],
      ['fashion', 'Fashion', 'ፋሽን እና አልባሳት', 'Shirt', '/src/assets/images/product_habesha_cotton_throw_1795435029783.jpg', 5],
      ['beauty-personal-care', 'Beauty & Personal Care', 'ውበት እና የግል እንክብካቤ', 'Sparkles', '/src/assets/images/product_skincare_argan_set_1795435029021.jpg', 6],
      ['health-wellness', 'Health & Wellness', 'ጤና እና ደህንነት', 'HeartPulse', '/src/assets/images/product_skincare_argan_set_1795435029021.jpg', 7],
      ['sports-outdoors', 'Sports & Outdoors', 'ስፖርት እና ከቤት ውጭ', 'Dumbbell', '/src/assets/images/product_solar_power_station_1795435029296.jpg', 8],
      ['baby-kids', 'Baby & Kids', 'ህፃናት እና ልጆች', 'Baby', '/src/assets/images/product_habesha_cotton_throw_1795435029783.jpg', 9],
      ['automotive', 'Automotive', 'የመኪና ዕቃዎች', 'Car', '/src/assets/images/product_solar_power_station_1795435029296.jpg', 10],
      ['books-stationery', 'Books & Stationery', 'መጽሐፍት እና የጽሕፈት መሳሪያዎች', 'BookOpen', '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg', 11],
      ['other-products', 'Other Products', 'ሌሎች ምርቶች', 'Package', '/src/assets/images/product_cordless_blender_1795435030395.jpg', 12],
    ];
    for (const c of categories) insertCat.run(...c);
  }

  const prodCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  const now = new Date().toISOString();
  const dealExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  if (prodCount === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        slug, sku, name_en, name_am, brand, category_slug, price_etb, original_price_etb,
        stock, description_en, description_am, specs_json, benefits_json, colors_json, sizes_json,
        warranty_en, warranty_am, images_json, video_url, is_featured, is_bestseller,
        is_tv_featured, tv_program_note, is_deal, deal_expires_at, rating, review_count,
        is_demo, qr_token, qr_scan_count, qr_generated_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const demoProducts = [
      {
        slug: 'abyssinia-buna-espresso-pro',
        sku: 'MTV-KIT-101',
        name_en: 'Abyssinia Buna & Espresso Pro Maker',
        name_am: 'አቢሲኒያ ቡና እና ኤስፕሬሶ ማሽን',
        brand: 'Abyssinia Home',
        category_slug: 'home-appliances',
        price_etb: 18500,
        original_price_etb: 22000,
        stock: 24,
        description_en: 'Demonstration Product: Precision 15-bar stainless steel espresso and Ethiopian roast coffee brewer with digital temperature control and milk frother wand. Built for 220V Ethiopian power standards.',
        description_am: 'የማሳያ ምርት፡ ዘመናዊ ዲጂታል የሙቀት መቆጣጠሪያ እና የወተት ማፍያ ያለው 15-ባር የኢትዮጵያ ቡና እና ኤስፕሬሶ መሥሪያ ማሽን። ለ220V የኤሌክትሪክ ኃይል ተስማሚ።',
        specs: [
          { label_en: 'Power Input', label_am: 'የኃይል መጠን', value: '220V–240V / 1450W' },
          { label_en: 'Pump Pressure', label_am: 'ግፊት', value: '15 Bar Italian Pump' },
          { label_en: 'Water Tank', label_am: 'የውሃ ማጠራቀሚያ', value: '1.8 Liters Removable' },
          { label_en: 'Body Material', label_am: 'ቁሳቁስ', value: 'Brushed Stainless Steel' }
        ],
        benefits_en: ['Digital LCD brew timer', 'Steam wand for macchiato & cappuccino', '220V surge-protected heating block'],
        benefits_am: ['ዲጂታል የሰዓት መቆጣጠሪያ', 'ለማኪያቶ እና ካፑቺኖ የሚሆን የእንፋሎት ቱቦ', 'ለ220V ኤሌክትሪክ ተስማሚ'],
        colors: ['Brushed Steel', 'Matte Black'],
        sizes: ['Standard 1.8L'],
        warranty_en: '12-month Merkato TV partner service warranty in Addis Ababa.',
        warranty_am: 'በአዲስ አበባ የ12 ወር የአገልግሎት ዋስትና።',
        images: ['/src/assets/images/product_buna_espresso_maker_1795435029016.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 1,
        tv_program_note: 'Demonstrated live on Morning Kitchen Showcase (09:30 EAT)',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.9,
        review_count: 2,
      },
      {
        slug: 'sheba-digital-air-fryer-6l',
        sku: 'MTV-KIT-102',
        name_en: 'Sheba Digital Air Fryer 6.0L Family Size',
        name_am: 'ሼባ ዲጂታል ኤር ፍራየር 6.0 ሊትር',
        brand: 'Sheba Kitchen',
        category_slug: 'kitchen-dining',
        price_etb: 9800,
        original_price_etb: 12500,
        stock: 38,
        description_en: 'Demonstration Product: Cook crispy samosas, roasted chicken, and vegetables using up to 85% less oil. Features 8 one-touch presets and a non-stick dishwasher-safe basket.',
        description_am: 'የማሳያ ምርት፡ በአነስተኛ ዘይት ሳምቡሳ፣ የተጠበሰ ዶሮ እና አትክልቶችን በፍጥነት የሚያበስል 6.0 ሊትር ዲጂታል ኤር ፍራየር።',
        specs: [
          { label_en: 'Capacity', label_am: 'መጠን', value: '6.0 Liters' },
          { label_en: 'Wattage', label_am: 'ኃይል', value: '1700W Rapid Air' },
          { label_en: 'Voltage', label_am: 'ቮልቴጅ', value: '220V / 50Hz' }
        ],
        benefits_en: ['85% less cooking oil', 'LED touch display with timer', 'Easy-clean non-stick basket'],
        benefits_am: ['እስከ 85% ያነሰ ዘይት ይጠቀማል', 'ንክኪ ዲጂታል ስክሪን', 'በቀላሉ የሚታጠብ ቅርጫት'],
        colors: ['Obsidian Black / Steel'],
        sizes: ['6.0L'],
        warranty_en: '12-month local replacement warranty for manufacturing defects.',
        warranty_am: 'የ12 ወር የአምራች ጉድለት ዋስትና።',
        images: ['/src/assets/images/product_smart_air_fryer_1795435029411.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 1,
        tv_program_note: 'Featured on Healthy Ethiopian Kitchen Hour',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.8,
        review_count: 1,
      },
      {
        slug: 'samsoniq-55-4k-uhd-smart-tv',
        sku: 'MTV-ELC-201',
        name_en: 'Samsoniq 55" 4K UHD Frameless Smart TV',
        name_am: 'ሳምሶኒክ 55 ኢንች 4K ስማርት ቴሌቪዥን',
        brand: 'Samsoniq',
        category_slug: 'electronics',
        price_etb: 46500,
        original_price_etb: 52000,
        stock: 11,
        description_en: 'Demonstration Product: Ultra-thin bezel 55-inch 4K UHD Smart LED television with built-in Wi-Fi, DVB-T2/S2 digital satellite tuner ready for Ethiopian channels, and 3 HDMI ports.',
        description_am: 'የማሳያ ምርት፡ ባለ 55 ኢንች 4K UHD ስማርት ቴሌቪዥን፣ አብሮ የተሰራ ዋይፋይ እና የዲጂታል ሳተላይት መቀበያ ያለው።',
        specs: [
          { label_en: 'Resolution', label_am: 'ጥራት', value: '3840 x 2160 (4K UHD)' },
          { label_en: 'Tuner', label_am: 'ቲዩነር', value: 'DVB-T2 / DVB-S2 Built-in' },
          { label_en: 'Connectivity', label_am: 'ግንኙነት', value: 'Wi-Fi, Bluetooth, 3x HDMI, 2x USB' }
        ],
        benefits_en: ['Built-in satellite tuner for Ethiopian TV', 'Ultra-bright IPS panel', 'Free wall-mount bracket included'],
        benefits_am: ['ለኢትዮጵያ ቻናሎች አብሮ የተሰራ ሳተላይት መቀበያ', 'ጥርት ያለ 4K ምስል', 'የግድግዳ መስቀያ ብራኬት አብሮ ይቀርባል'],
        colors: ['Black'],
        sizes: ['55 Inch'],
        warranty_en: '24-month authorized electronics warranty.',
        warranty_am: 'የ24 ወር የኤሌክትሮኒክስ ዋስትና።',
        images: ['/src/assets/images/product_4k_smart_tv_1795435029166.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 1,
        tv_program_note: 'Featured on Prime Tech Showcase',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.9,
        review_count: 1,
      },
      {
        slug: 'habesha-tibeb-cotton-throw-blanket',
        sku: 'MTV-HOM-301',
        name_en: 'Handwoven Ethiopian Cotton Throw with Tibeb Border',
        name_am: 'በእጅ የተሸመነ የኢትዮጵያ ጥጥ ጋቢ/ብርድ ልብስ',
        brand: 'Shiro Meda Artisans',
        category_slug: 'home-living',
        price_etb: 3450,
        original_price_etb: null,
        stock: 42,
        description_en: 'Demonstration Product: 100% highland Ethiopian cotton woven on traditional wooden looms with an orange and deep navy geometric tibeb motif. Soft, breathable, and machine washable on gentle cycle.',
        description_am: 'የማሳያ ምርት፡ 100% ከኢትዮጵያ ጥጥ በባህላዊ ሽመና የተሰራ፣ ብርቱካናማ እና ሰማያዊ ጥበብ ያለው ለሳሎን እና መኝታ ቤት ውበት የሚሰጥ ልዩ ጨርቅ።',
        specs: [
          { label_en: 'Material', label_am: 'ቁሳቁስ', value: '100% Ethiopian Cotton' },
          { label_en: 'Dimensions', label_am: 'መጠን', value: '160cm x 220cm' },
          { label_en: 'Origin', label_am: 'ምንጭ', value: 'Addis Ababa Artisan Cooperative' }
        ],
        benefits_en: ['Handcrafted Ethiopian heritage weave', 'Breathable year-round comfort', 'Colorfast natural & dyed border'],
        benefits_am: ['በኢትዮጵያውያን ሸማኔዎች የተሰራ', 'ለሁሉም ወቅት ምቹ', 'ቀለሙ የማይለቅ ጥበብ'],
        colors: ['Natural Cream / Orange Tibeb'],
        sizes: ['160x220cm'],
        warranty_en: '7-day exchange guarantee for unused condition.',
        warranty_am: 'ያልተጠቀሙበት ከሆነ በ7 ቀን ውስጥ የመቀየር ዋስትና።',
        images: ['/src/assets/images/product_habesha_cotton_throw_1795435029783.jpg'],
        is_featured: 1,
        is_bestseller: 0,
        is_tv_featured: 1,
        tv_program_note: 'Featured on Home & Heritage Spotlight',
        is_deal: 0,
        deal_expires_at: null,
        rating: 4.9,
        review_count: 1,
      },
      {
        slug: 'vortex-max-heavy-duty-blender',
        sku: 'MTV-KIT-103',
        name_en: 'Vortex Max 1500W Glass Jar Blender',
        name_am: 'ቮርቴክስ ማክስ 1500W ኃይለኛ መፍጫ',
        brand: 'Vortex Kitchen',
        category_slug: 'kitchen-dining',
        price_etb: 6400,
        original_price_etb: 7500,
        stock: 29,
        description_en: 'Demonstration Product: Commercial-grade 1500W motor with thick 2.0L borosilicate glass jar and 6 hardened stainless blades—ideal for berbere spices, smoothies, and chickpeas.',
        description_am: 'የማሳያ ምርት፡ 1500W ኃይል ያለው እና 2.0 ሊትር ወፍራም የመስታወት ጆግ ያለው ለጁስ እና ለቅመማ ቅመም መፍጫ ተስማሚ።',
        specs: [
          { label_en: 'Motor Power', label_am: 'የሞተር ኃይል', value: '1500W Copper Motor' },
          { label_en: 'Jar Material', label_am: 'የጆግ ቁሳቁስ', value: '2.0L Tempered Glass' },
          { label_en: 'Speed Levels', label_am: 'ፍጥነት', value: '10 Variable + Pulse' }
        ],
        benefits_en: ['Crushes ice and dry spices effortlessly', 'Full copper motor for long durability', 'Thermal overload protection'],
        benefits_am: ['በረዶ እና ደረቅ ቅመሞችን በቀላሉ ይፈጫል', 'ረጅም ዕድሜ ያለው የመዳብ ሞተር', 'ከመጠን በላይ ሙቀት መከላከያ'],
        colors: ['Brushed Silver'],
        sizes: ['2.0L'],
        warranty_en: '12-month motor warranty.',
        warranty_am: 'የ12 ወር የሞተር ዋስትና።',
        images: ['/src/assets/images/product_cordless_blender_1795435030395.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 0,
        tv_program_note: '',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.7,
        review_count: 0,
      },
      {
        slug: 'volta-500-solar-backup-station',
        sku: 'MTV-ELC-202',
        name_en: 'Volta 500W Portable Solar Power Station & LED Kit',
        name_am: 'ቮልታ 500W ተንቀሳቃሽ የሶላር ኃይል ጣቢያ እና መብራት',
        brand: 'Volta Energy',
        category_slug: 'electronics',
        price_etb: 29900,
        original_price_etb: 34500,
        stock: 15,
        description_en: 'Demonstration Product: Reliable LiFePO4 512Wh backup power station with folding solar panel and 3 hanging LED lanterns. Powers laptops, Wi-Fi routers, phones, and TVs during outages.',
        description_am: 'የማሳያ ምርት፡ የኤሌክትሪክ መቆራረጥ ሲኖር ላፕቶፕ፣ ዋይፋይ፣ ስልክ እና ቴሌቪዥን የሚያበራ 512Wh ሶላር ባትሪ ከ3 ተንጠልጣይ መብራቶች ጋር።',
        specs: [
          { label_en: 'Battery Capacity', label_am: 'የባትሪ አቅም', value: '512Wh LiFePO4' },
          { label_en: 'AC Output', label_am: 'ውጤት', value: '500W Pure Sine Wave (220V)' },
          { label_en: 'Included', label_am: 'አብሮ የሚቀርብ', value: '100W Solar Panel + 3 LED Lamps' }
        ],
        benefits_en: ['3,000+ charge cycle LiFePO4 battery', 'Fast solar and wall recharge', 'USB-C PD + 220V AC ports'],
        benefits_am: ['ረጅም ጊዜ የሚያገለግል LiFePO4 ባትሪ', 'በፀሐይ እና በኤሌክትሪክ ይሞላል', 'የተለያዩ የኃይል መሰኪያዎች አሉት'],
        colors: ['Charcoal / Orange'],
        sizes: ['512Wh'],
        warranty_en: '18-month battery & inverter warranty.',
        warranty_am: 'የ18 ወር ዋስትና።',
        images: ['/src/assets/images/product_solar_power_station_1795435029296.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 1,
        tv_program_note: 'Top Viewer Pick on Merkato TV Home Solutions',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.9,
        review_count: 1,
      },
      {
        slug: 'botanica-moringa-argan-skincare-duo',
        sku: 'MTV-BTY-401',
        name_en: 'Botanica Natural Facial Oil & Night Cream Set',
        name_am: 'ቦታኒካ የተፈጥሮ የፊት ዘይት እና ክሬም ስብስብ',
        brand: 'Botanica Ethiopia',
        category_slug: 'beauty-personal-care',
        price_etb: 2450,
        original_price_etb: 2900,
        stock: 56,
        description_en: 'Demonstration Product: Cold-pressed botanical facial oil paired with nourishing wild-rose night cream. Formulated for dry highland climates and daily hydration.',
        description_am: 'የማሳያ ምርት፡ ለደረቅ አየር እና ለዕለታዊ የቆዳ እንክብካቤ ተስማሚ የሆነ የተፈጥሮ የፊት ዘይት እና ክሬም ስብስብ።',
        specs: [
          { label_en: 'Volume', label_am: 'መጠን', value: '30ml Serum + 50ml Cream' },
          { label_en: 'Key Ingredients', label_am: 'ዋና ግብዓቶች', value: 'Argan, Jojoba, Botanical Extracts' }
        ],
        benefits_en: ['Paraben and sulfate free', 'Lightweight fast absorption', 'Sealed amber glass packaging'],
        benefits_am: ['ጎጂ ኬሚካሎች የሌሉበት', 'በፍጥነት ወደ ቆዳ የሚገባ', 'ጥራት ያለው የመስታወት መያዣ'],
        colors: ['Amber Set'],
        sizes: ['2-Piece Set'],
        warranty_en: 'Quality sealed packaging guaranteed on delivery.',
        warranty_am: 'በታሸገ ሁኔታ መድረሱ ይረጋገጣል።',
        images: ['/src/assets/images/product_skincare_argan_set_1795435029021.jpg'],
        is_featured: 0,
        is_bestseller: 1,
        is_tv_featured: 0,
        tv_program_note: '',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.8,
        review_count: 0,
      },
      {
        slug: 'aurora-7pc-ceramic-cookware-set',
        sku: 'MTV-KIT-104',
        name_en: 'Aurora 7-Piece Ceramic Non-Stick Cookware Set',
        name_am: 'አውሮራ 7-ክፍል ሴራሚክ የማይዝ የምግብ ማብሰያ ድስቶች',
        brand: 'Aurora Home',
        category_slug: 'kitchen-dining',
        price_etb: 14200,
        original_price_etb: 16800,
        stock: 19,
        description_en: 'Demonstration Product: Heavy-gauge cream ceramic non-stick pots and frying pans with tempered glass lids and riveted copper-finish handles. Induction and gas stove compatible.',
        description_am: 'የማሳያ ምርት፡ በጋዝ እና በኤሌክትሪክ ምድጃ የሚሰራ፣ የማይዝ 7-ክፍል ሴራሚክ ድስት እና መጥበሻ ስብስብ።',
        specs: [
          { label_en: 'Pieces', label_am: 'ብዛት', value: '7 Pieces (3 Pots + 2 Pans + 2 Lids)' },
          { label_en: 'Coating', label_am: 'ሽፋን', value: 'PFOA-Free Ceramic Non-Stick' },
          { label_en: 'Compatibility', label_am: 'ተስማሚነት', value: 'Gas, Electric & Induction' }
        ],
        benefits_en: ['Zero PFOA/PTFE healthy ceramic coating', 'Tempered glass steam-vent lids', 'Even heat copper base'],
        benefits_am: ['ለጤና ተስማሚ ሴራሚክ ሽፋን', 'ሙቀትን እኩል የሚያሰራጭ መሠረት', 'በቀላሉ የሚጸዳ'],
        colors: ['Cream & Copper'],
        sizes: ['7-Piece Full Set'],
        warranty_en: '12-month coating & handle warranty.',
        warranty_am: 'የ12 ወር ዋስትና።',
        images: ['/src/assets/images/product_ceramic_cookware_set_1795435029393.jpg'],
        is_featured: 1,
        is_bestseller: 1,
        is_tv_featured: 1,
        tv_program_note: 'Featured on Ethiopian Family Kitchen Live',
        is_deal: 1,
        deal_expires_at: dealExpiry,
        rating: 4.9,
        review_count: 1,
      },
    ];

    for (const p of demoProducts) {
      insertProd.run(
        p.slug,
        p.sku,
        p.name_en,
        p.name_am,
        p.brand,
        p.category_slug,
        p.price_etb,
        p.original_price_etb,
        p.stock,
        p.description_en,
        p.description_am,
        JSON.stringify(p.specs),
        JSON.stringify({ en: p.benefits_en, am: p.benefits_am }),
        JSON.stringify(p.colors),
        JSON.stringify(p.sizes),
        p.warranty_en,
        p.warranty_am,
        JSON.stringify(p.images),
        '',
        p.is_featured,
        p.is_bestseller,
        p.is_tv_featured,
        p.tv_program_note,
        p.is_deal,
        p.deal_expires_at,
        p.rating,
        p.review_count,
        1,
        crypto.randomUUID(),
        0,
        now,
        now,
        now
      );
    }

    const firstProd = db.prepare('SELECT id FROM products WHERE slug = ?').get('abyssinia-buna-espresso-pro') as { id: number };
    const secondProd = db.prepare('SELECT id FROM products WHERE slug = ?').get('sheba-digital-air-fryer-6l') as { id: number };
    const thirdProd = db.prepare('SELECT id FROM products WHERE slug = ?').get('samsoniq-55-4k-uhd-smart-tv') as { id: number };

    const insertRev = db.prepare('INSERT INTO reviews (product_id, customer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)');
    if (firstProd) {
      insertRev.run(firstProd.id, 'Dawit Bekele (Bole)', 5, 'Watched the demonstration on TV and scanned the QR code right away. Delivered the next morning in Bole.', now);
      insertRev.run(firstProd.id, 'Selamawit Tadesse (Kazanchis)', 5, 'Works great on 220V and makes rich macchiato foam.', now);
    }
    if (secondProd) {
      insertRev.run(secondProd.id, 'Hanna Girma (CMC)', 5, '6L capacity is generous for family meals and easy to clean.', now);
    }
    if (thirdProd) {
      insertRev.run(thirdProd.id, 'Yohannes Alemu (Piassa)', 5, 'Crisp 4K picture and the built-in satellite tuner works smoothly.', now);
    }
  }

  const tvRow = db.prepare('SELECT id FROM tv_settings WHERE id = 1').get();
  if (!tvRow) {
    const featuredProd = db.prepare('SELECT id FROM products WHERE slug = ?').get('abyssinia-buna-espresso-pro') as { id: number } | undefined;
    db.prepare(`
      INSERT INTO tv_settings (
        id, stream_url, program_title_en, program_title_am, presenter_name, presenter_title,
        featured_product_id, is_live, schedule_json, recorded_programs_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      '',
      'Morning Home & Kitchen Showcase',
      'የጠዋት የቤት እና የወጥ ቤት ምርቶች ማሳያ',
      'Meron Tadesse',
      'Senior Merkato TV Presenter',
      featuredProd?.id || 1,
      JSON.stringify([
        { id: 'sch-1', time_label: '09:30 EAT', title_en: 'Morning Home & Kitchen Showcase', title_am: 'የጠዋት የወጥ ቤት ማሳያ', presenter: 'Meron Tadesse', product_slug: 'abyssinia-buna-espresso-pro' },
        { id: 'sch-2', time_label: '13:00 EAT', title_en: 'Healthy Cooking with Sheba Air Fryer', title_am: 'ጤናማ ምግብ አዘገጃጀት', presenter: 'Biniyam Tesfaye', product_slug: 'sheba-digital-air-fryer-6l' },
        { id: 'sch-3', time_label: '17:30 EAT', title_en: 'Solar & Home Electronics Hour', title_am: 'የሶላር እና ኤሌክትሮኒክስ ሰዓት', presenter: 'Rahel Abebe', product_slug: 'volta-500-solar-backup-station' },
        { id: 'sch-4', time_label: '20:00 EAT', title_en: 'Prime Evening Living & 4K TV Special', title_am: 'የምሽት ልዩ የቤት ዕቃዎች ፕሮግራም', presenter: 'Meron Tadesse', product_slug: 'samsoniq-55-4k-uhd-smart-tv' }
      ]),
      JSON.stringify([
        { id: 'rec-1', title_en: 'Abyssinia Buna Maker Full Demo', title_am: 'የቡና ማሽን ሙሉ ማሳያ', presenter: 'Meron Tadesse', duration: '14:20', video_url: '', thumbnail: '/src/assets/images/product_buna_espresso_maker_1795435029016.jpg', product_slug: 'abyssinia-buna-espresso-pro', broadcast_date: 'Yesterday' },
        { id: 'rec-2', title_en: 'Volta 500W Solar Backup Test', title_am: 'የሶላር ኃይል ሙከራ', presenter: 'Rahel Abebe', duration: '11:45', video_url: '', thumbnail: '/src/assets/images/product_solar_power_station_1795435029296.jpg', product_slug: 'volta-500-solar-backup-station', broadcast_date: '2 days ago' },
        { id: 'rec-3', title_en: 'Aurora 7-Piece Ceramic Cookware Tour', title_am: 'የአውሮራ ሴራሚክ ድስቶች ማሳያ', presenter: 'Biniyam Tesfaye', duration: '09:50', video_url: '', thumbnail: '/src/assets/images/product_ceramic_cookware_set_1795435029393.jpg', product_slug: 'aurora-7pc-ceramic-cookware-set', broadcast_date: '4 days ago' }
      ])
    );
  }

  const slideCount = (db.prepare('SELECT COUNT(*) as c FROM hero_slides').get() as { c: number }).c;
  if (slideCount === 0) {
    const insertSlide = db.prepare(`
      INSERT INTO hero_slides (title_en, title_am, subtitle_en, subtitle_am, badge_en, badge_am, image, cta_label_en, cta_label_am, cta_link, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertSlide.run(
      'Discover. Shop. Enjoy.',
      'ያግኙ። ይሸምቱ። ይደሰቱ።',
      'Your favorite products, demonstrated live on Ethiopian television and delivered directly to your doorstep.',
      'በመርካቶ ቲቪ ቀጥታ የቀረቡ ምርቶችን በQR ኮድ ወይም በድረ-ገጽ በቀላሉ ይዘዙ።',
      'Featured on Merkato TV',
      'በመርካቶ ቲቪ የቀረበ',
      '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg',
      'Shop Featured Products',
      'ምርቶችን ይመልከቱ',
      '/shop'
    );
    insertSlide.run(
      '4K Entertainment & Smart Home Tech',
      'ዘመናዊ 4K ቴሌቪዥን እና የቤት ኤሌክትሮኒክስ',
      'Explore Smart TVs, solar backup stations, and home electronics tested live on Merkato TV Shopping.',
      'በቀጥታ ስርጭት የተፈተሹ ዘመናዊ ቴሌቪዥኖች እና የሶላር ኃይል መገልገያዎች።',
      'TV Broadcast Special',
      'የቴሌቪዥን ልዩ ቅናሽ',
      '/src/assets/images/hero_electronics_showcase_1795435029464.jpg',
      'Explore Electronics',
      'ኤሌክትሮኒክስ ይመልከቱ',
      '/shop?category=electronics'
    );
  }

  const siteRow = db.prepare('SELECT id, business_phone, whatsapp_number FROM site_settings WHERE id = 1').get() as
    | { id: number; business_phone: string; whatsapp_number: string }
    | undefined;
  const officialPhones = '0949 69 88 88, 0949 70 88 88, 0949 71 88 88, 0949 72 88 88';
  const officialWhatsapp = '+251 949 69 88 88';

  if (!siteRow) {
    db.prepare(`
      INSERT INTO site_settings (
        id, production_domain, business_phone, whatsapp_number, email,
        address_en, address_am, hours_en, hours_am, logo_data_url,
        delivery_zones_json, payment_providers_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?)
    `).run(
      'https://merkatotv.et',
      officialPhones,
      officialWhatsapp,
      'support@merkatotv.et',
      'Addis Ababa, Ethiopia (Configure exact studio/office address in Admin Settings)',
      'አዲስ አበባ፣ ኢትዮጵያ (ትክክለኛ አድራሻ በአድሚን ቅንብር ውስጥ ያስተካክሉ)',
      'Monday – Saturday: 8:30 AM – 8:00 PM EAT',
      'ሰኞ – ቅዳሜ፡ ከጠዋቱ 2:30 – ምሽቱ 2:00',
      JSON.stringify([
        { id: 'addis-inner', region: 'Addis Ababa', city: 'Addis Ababa (Bole, Kirkos, Yeka, Arada, Lideta)', fee_etb: 150, estimated_days: '1–2 business days', active: true },
        { id: 'addis-outer', region: 'Addis Ababa', city: 'Addis Ababa (Akaki Kality, Kolfe, Nifas Silk, Lemi Kura)', fee_etb: 220, estimated_days: '1–2 business days', active: true },
        { id: 'oromia-adama', region: 'Oromia', city: 'Adama / Bishoftu', fee_etb: 350, estimated_days: '2–3 business days', active: true },
        { id: 'sidama-hawassa', region: 'Sidama', city: 'Hawassa', fee_etb: 450, estimated_days: '2–4 business days', active: true },
        { id: 'amhara-bahirdar', region: 'Amhara', city: 'Bahir Dar / Gondar', fee_etb: 480, estimated_days: '3–5 business days', active: true },
        { id: 'diredawa', region: 'Dire Dawa', city: 'Dire Dawa / Harar', fee_etb: 480, estimated_days: '3–5 business days', active: true },
        { id: 'tigray-mekelle', region: 'Tigray', city: 'Mekelle', fee_etb: 520, estimated_days: '3–5 business days', active: true },
        { id: 'oromia-jimma', region: 'Oromia', city: 'Jimma', fee_etb: 480, estimated_days: '3–5 business days', active: true }
      ]),
      JSON.stringify([
        {
          id: 'cod',
          name: 'Cash on Delivery',
          name_am: 'ዕቃው ሲደርስ በጥሬ ገንዘብ መክፈል',
          enabled: true,
          configured: true,
          instructions_en: 'Pay in Ethiopian Birr upon delivery inspection.',
          instructions_am: 'ዕቃው ሲደርስዎት በኢትዮጵያ ብር ይክፈሉ።'
        },
        {
          id: 'telebirr',
          name: 'Telebirr',
          name_am: 'ቴሌብር (Telebirr)',
          enabled: true,
          configured: false,
          instructions_en: 'Telebirr merchant gateway is awaiting live merchant credentials in Admin Settings. Orders placed with this option are recorded as Pending Payment for manual merchant confirmation.',
          instructions_am: 'የቴሌብር ቀጥታ ክፍያ ቁልፍ ገና አልተገናኘም። ትዕዛዝዎ በመጠባበቅ ላይ ተመዝግቦ በስልክ ማረጋገጫ ይላክልዎታል።'
        },
        {
          id: 'cbe_birr',
          name: 'CBE Birr / Bank Transfer',
          name_am: 'ሲቢኢ ብር / የባንክ ዝውውር',
          enabled: true,
          configured: false,
          instructions_en: 'CBE Birr API is awaiting merchant configuration. Order will be held as Pending Payment until verified by our team.',
          instructions_am: 'የሲቢኢ ብር API ገና አልተገናኘም። ትዕዛዝዎ ክፍያው እስኪረጋገጥ በመጠባበቅ ላይ ይቆያል።'
        },
        {
          id: 'chapa',
          name: 'Chapa Online Checkout',
          name_am: 'ቻፓ (Chapa)',
          enabled: false,
          configured: false,
          instructions_en: 'Chapa gateway is disabled until live merchant keys are configured by the administrator.',
          instructions_am: 'የቻፓ ክፍያ በአድሚን እስኪዋቀር ድረስ ዝግ ነው።'
        }
      ])
    );
  } else if (siteRow.business_phone.includes('Configure in Admin')) {
    db.prepare('UPDATE site_settings SET business_phone = ?, whatsapp_number = ? WHERE id = 1').run(
      officialPhones,
      siteRow.whatsapp_number === '+251 90 000 0000' ? officialWhatsapp : siteRow.whatsapp_number
    );
  }

  const defaultSocialLinks = {
    facebook: '',
    telegram: '',
    tiktok: '',
    youtube: '',
    instagram: '',
  };
  const defaultAnnouncementBar = {
    enabled: false,
    text_en: 'Watch Merkato TV Shopping Live & Order by Phone: 0949 69 88 88',
    text_am: 'መርካቶ ቲቪ ገበያን በቀጥታ ይከታተሉ · በስልክ ይዘዙ፡ 0949 69 88 88',
    link: '/live-tv',
  };
  const defaultPageContent = {
    about_headline_en: 'Connecting Ethiopian Television Viewers Directly to Modern Retail',
    about_headline_am: 'የኢትዮጵያን ቴሌቪዥን እና ኦንላይን ግብይት በአንድ ላይ የሚያገናኝ መድረክ',
    about_intro_en:
      'Merkato TV Shopping is an Ethiopian television-broadcast home shopping and e-commerce platform. Inspired by international television retail networks and built specifically for Ethiopia, we let viewers watch honest product demonstrations on TV, scan on-screen QR codes, and complete orders smoothly in Ethiopian Birr.',
    about_intro_am:
      'መርካቶ ቲቪ ገበያ ደንበኞች ምርቶችን በቀጥታ የቴሌቪዥን ስርጭት ተመልክተው፣ አጠቃቀማቸውን ተረድተው፣ በስክሪኑ ላይ የሚታየውን QR ኮድ በስልካቸው ስካን በማድረግ በቀጥታ እንዲገዙ የተዘጋጀ የቴሌቪዥን እና የኦንላይን ግብይት አገልግሎት ነው።',
    about_vision_en:
      'To become Ethiopia’s most trusted television and online home shopping experience—making product discovery transparent, visual, and accessible across every region.',
    about_vision_am:
      'በኢትዮጵያ ውስጥ በቴሌቪዥን እና በዲጂታል መንገድ የታመነ፣ ግልጽ እና ምቹ የቤት ለቤት ግብይት ተሞክሮ መገንባት።',
    about_mission_en:
      'To bridge television broadcasting and mobile e-commerce through unique product QR codes, clear Ethiopian Birr pricing, and responsive local customer support.',
    about_mission_am:
      'ጥራት ያላቸውን የቤት፣ የወጥ ቤት እና የኤሌክትሮኒክስ ምርቶችን በቀጥታ ስርጭት በማሳየትና በQR ኮድ በማገናኘት የግዢ ሂደቱን ቀላል ማድረግ።',
    about_concept_en:
      'Instead of guessing from static thumbnails, viewers see live product demonstrations on TV and scan directly to the exact product page on Android or iPhone.',
    about_concept_am:
      'ከማዘዝዎ በፊት ምርቱን በተግባር በቴሌቪዥን ያዩታል፤ በስልክዎ QR ኮዱን ስካን አድርገው ትክክለኛውን ምርት ያገኛሉ።',
    delivery_policy_en: 'Delivery fees are calculated transparently by Ethiopian region and city at checkout.',
    delivery_policy_am: 'የመላኪያ ክፍያ እንደየክልሉ እና ከተማው በግልጽ በመክፈያ ገጹ ላይ ይሰላል።',
    return_policy_en:
      'Customers may inspect delivered items upon arrival and contact customer support for eligible returns or defective item exchanges.',
    return_policy_am: 'ደንበኞች ዕቃው ሲደርስ በማረጋገጥ ጉድለት ካለው ለመመለስ ወይም ለመቀየር የደንበኞች ድጋፍን ማነጋገር ይችላሉ።',
    privacy_policy_en:
      'Customer phone numbers and Ethiopian delivery addresses are used strictly to process orders, coordinate delivery, and provide order tracking verification.',
    privacy_policy_am: 'የደንበኞች ስልክ እና አድራሻ ትዕዛዝን ለማድረስ እና ለመከታተያ አገልግሎት ብቻ ይውላል።',
    terms_en:
      'All prices are listed in Ethiopian Birr (ETB). Product availability and promotional dates are managed by Merkato TV Shopping.',
    terms_am: 'ሁሉም ዋጋዎች በኢትዮጵያ ብር (ETB) ቀርበዋል። የምርት አቅርቦት በመርካቶ ቲቪ ገበያ ይተዳደራል።',
    footer_tagline_en:
      'Merkato TV Shopping connects Ethiopian television viewers directly to trusted retail products through live broadcast demonstrations and scannable QR codes.',
    footer_tagline_am:
      'መርካቶ ቲቪ ገበያ የኢትዮጵያ የቴሌቪዥን ግብይት እና የኦንላይን መገበያያ መድረክ ሲሆን ደንበኞችን በQR ኮድ እና በድረ-ገጽ በቀጥታ ያገናኛል።',
  };

  const cmsRow = db
    .prepare('SELECT social_links_json, announcement_bar_json, page_content_json FROM site_settings WHERE id = 1')
    .get() as { social_links_json: string; announcement_bar_json: string; page_content_json: string } | undefined;

  if (cmsRow) {
    if (!cmsRow.social_links_json || cmsRow.social_links_json === '{}') {
      db.prepare('UPDATE site_settings SET social_links_json = ? WHERE id = 1').run(JSON.stringify(defaultSocialLinks));
    }
    if (!cmsRow.announcement_bar_json || cmsRow.announcement_bar_json === '{}') {
      db.prepare('UPDATE site_settings SET announcement_bar_json = ? WHERE id = 1').run(JSON.stringify(defaultAnnouncementBar));
    }
    if (!cmsRow.page_content_json || cmsRow.page_content_json === '{}') {
      db.prepare('UPDATE site_settings SET page_content_json = ? WHERE id = 1').run(JSON.stringify(defaultPageContent));
    }
  }
}
