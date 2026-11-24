import {
  BarChart3,
  Edit3,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  QrCode,
  Radio,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import {
  ContactMessage,
  CustomerUser,
  HeroSlide,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
  StaffRole,
  StaffUser,
  TVSettings,
} from '../types';
import { formatETB } from '../utils/format';
import { AdminQrTab } from './AdminQrTab';

type AdminTab =
  | 'overview'
  | 'products'
  | 'qr'
  | 'orders'
  | 'livetv'
  | 'promotions'
  | 'customers'
  | 'reports'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Preparing Order',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const AdminPage: React.FC = () => {
  const {
    lang,
    staffToken,
    staffUser,
    setStaffSession,
    categories,
    tvSettings,
    siteSettings,
    refreshBootstrap,
    showToast,
  } = useStore();

  // Auth / First-Run Setup state
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin Data state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [metrics, setMetrics] = useState<{
    total_sales_etb: number;
    total_orders: number;
    pending_orders: number;
    completed_orders: number;
    total_products: number;
    low_stock_count: number;
    total_customers: number;
  } | null>(null);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<CustomerUser[]>([]);
  const [adminStaff, setAdminStaff] = useState<StaffUser[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessage[]>([]);
  const [adminSlides, setAdminSlides] = useState<HeroSlide[]>([]);

  // Product Editor Modal / Form
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [imagesInput, setImagesInput] = useState('');
  const [colorsInput, setColorsInput] = useState('');
  const [sizesInput, setSizesInput] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Live TV form state
  const [tvForm, setTvForm] = useState<TVSettings | null>(null);

  // Site Settings form state
  const [siteForm, setSiteForm] = useState<SiteSettings | null>(null);

  // New Banner Slide state
  const [newSlideTitleEn, setNewSlideTitleEn] = useState('');
  const [newSlideTitleAm, setNewSlideTitleAm] = useState('');
  const [newSlideSubtitleEn, setNewSlideSubtitleEn] = useState('');
  const [newSlideImage, setNewSlideImage] = useState('/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg');
  const [newSlideLink, setNewSlideLink] = useState('/deals');

  // New Staff state
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('Product Manager');
  const [newStaffPassword, setNewStaffPassword] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data) => {
        setNeedsInitialSetup(Boolean(data.needsInitialSetup));
        setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!staffToken) return;
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    setMetrics(data.metrics);
    setAdminProducts(data.products || []);
    setAdminOrders(data.orders || []);
    setAdminCustomers(data.customers || []);
    setAdminStaff(data.staff || []);
    setAdminMessages(data.messages || []);
    setAdminSlides(data.hero_slides || []);
  }, [staffToken]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (tvSettings) setTvForm(JSON.parse(JSON.stringify(tvSettings)));
  }, [tvSettings]);

  useEffect(() => {
    if (siteSettings) setSiteForm(JSON.parse(JSON.stringify(siteSettings)));
  }, [siteSettings]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/admin/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: loginName, email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Setup failed');
      return;
    }
    setNeedsInitialSetup(false);
    setStaffSession(data.token, data.staff);
    showToast('Super Administrator account claimed');
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Sign-in failed');
      return;
    }
    setStaffSession(data.token, data.staff);
    showToast(`Signed in as ${data.staff.role}`);
  };

  const openNewProductForm = () => {
    setEditingProduct({
      name_en: '',
      name_am: '',
      brand: 'Merkato Select',
      sku: `MTV-${Math.floor(1000 + Math.random() * 9000)}`,
      category_slug: categories[0]?.slug || 'electronics',
      price_etb: 2500,
      original_price_etb: null,
      stock: 15,
      description_en: '',
      description_am: '',
      warranty_en: '12-month local partner warranty',
      warranty_am: 'የ12 ወር ዋስትና',
      is_featured: true,
      is_bestseller: false,
      is_tv_featured: true,
      tv_program_note: '',
      is_deal: false,
      is_demo: false,
    });
    setImagesInput('/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg');
    setColorsInput('');
    setSizesInput('');
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct({ ...p });
    setImagesInput(p.images.join('\n'));
    setColorsInput(p.colors.join(', '));
    setSizesInput(p.sizes.join(', '));
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImagesInput((prev) => (prev ? `${prev}\n${reader.result}` : String(reader.result)));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !staffToken) return;
    const payload = {
      ...editingProduct,
      images: imagesInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: colorsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: sizesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const isUpdate = Boolean(editingProduct.id);
    const res = await fetch(
      isUpdate ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products',
      {
        method: isUpdate ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save product');
      return;
    }
    setEditingProduct(null);
    await loadDashboard();
    await refreshBootstrap();
    showToast(isUpdate ? 'Product updated (QR preserved)' : 'Product & unique QR code created');
  };

  const handleDeleteProduct = async (id: number) => {
    if (!staffToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    if (res.ok) {
      await loadDashboard();
      await refreshBootstrap();
      showToast('Product deleted');
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: OrderStatus, payment_status?: string) => {
    if (!staffToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ status, payment_status }),
    });
    if (res.ok) {
      await loadDashboard();
      showToast(`Order updated to ${status}`);
    }
  };

  const handleSaveTvSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tvForm || !staffToken) return;
    const res = await fetch('/api/admin/tv-settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify(tvForm),
    });
    if (res.ok) {
      await refreshBootstrap();
      showToast('Live TV configuration saved');
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteForm || !staffToken) return;
    const res = await fetch('/api/admin/site-settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify(siteForm),
    });
    if (res.ok) {
      await refreshBootstrap();
      showToast('Store settings saved');
    }
  };

  const handleAddSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    const res = await fetch('/api/admin/slides', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        title_en: newSlideTitleEn,
        title_am: newSlideTitleAm,
        subtitle_en: newSlideSubtitleEn,
        image: newSlideImage,
        cta_link: newSlideLink,
      }),
    });
    if (res.ok) {
      setNewSlideTitleEn('');
      setNewSlideTitleAm('');
      setNewSlideSubtitleEn('');
      await loadDashboard();
      await refreshBootstrap();
      showToast('Promotional banner added');
    }
  };

  const handleDeleteSlide = async (id: number) => {
    if (!staffToken) return;
    await fetch(`/api/admin/slides/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    await loadDashboard();
    await refreshBootstrap();
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        name: newStaffName,
        email: newStaffEmail,
        role: newStaffRole,
        password: newStaffPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not create staff');
      return;
    }
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffPassword('');
    await loadDashboard();
    showToast('Staff member added');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !siteForm) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSiteForm({ ...siteForm, logo_data_url: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  if (authLoading) {
    return (
      <main className="max-w-md mx-auto px-4 py-20 text-center text-sm text-[#6B7280] dark:text-[#94A3B8]">
        Loading administrator portal...
      </main>
    );
  }

  // Unauthenticated View: First-Run Setup Claim OR Standard Staff Sign-In
  if (!staffToken || !staffUser) {
    return (
      <main className="max-w-md mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#172D45] dark:bg-[#19324E] text-[#F7941D] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
                {needsInitialSetup ? 'First-Run Admin Setup' : 'Merkato TV Admin Portal'}
              </h1>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                {needsInitialSetup
                  ? 'Claim your Super Administrator credentials to unlock store management.'
                  : 'Authorized staff sign-in required.'}
              </p>
            </div>
          </div>

          {needsInitialSetup ? (
            <form onSubmit={handleClaimAdmin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Administrator Name</label>
                <input
                  type="text"
                  required
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  placeholder="e.g. Store Director"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@merkatotv.et"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  Create Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                />
              </div>
              {authError && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{authError}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
              >
                Claim Super Administrator Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              {!envPasscodeConfigured && (
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Staff Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@merkatotv.et"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {envPasscodeConfigured ? 'Admin Passcode' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                />
              </div>
              {authError && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{authError}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-sm font-bold cursor-pointer"
              >
                Sign In to Admin Dashboard
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  const role = staffUser.role;
  const canManageProducts = role === 'Super Administrator' || role === 'Product Manager';
  const canManageOrders = role === 'Super Administrator' || role === 'Order Manager' || role === 'Customer Support';
  const canManageSettings = role === 'Super Administrator';

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ElementType; visible: boolean }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, visible: true },
    { id: 'products', label: 'Products & Inventory', icon: Package, visible: canManageProducts },
    { id: 'qr', label: 'QR Code Center', icon: QrCode, visible: canManageProducts },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, visible: canManageOrders },
    { id: 'livetv', label: 'Live TV Studio', icon: Radio, visible: canManageProducts },
    { id: 'promotions', label: 'Promotions & Banners', icon: Sparkles, visible: canManageProducts },
    { id: 'customers', label: 'Customers & Support', icon: Users, visible: canManageOrders },
    { id: 'reports', label: 'Reports', icon: BarChart3, visible: true },
    { id: 'settings', label: 'Settings & Staff', icon: Settings, visible: canManageSettings },
  ];

  const filteredOrders = adminOrders.filter((o) => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q)
    );
  });

  const lowStockList = adminProducts.filter((p) => p.stock <= 10);
  const topQrProducts = [...adminProducts].sort((a, b) => b.qr_scan_count - a.qr_scan_count).slice(0, 5);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8EBF0] dark:border-[#243850] mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E87500] dark:text-[#FFA238]">{staffUser.role}</span>
          <h1 className="text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">Merkato TV Administration</h1>
        </div>
        <button
          type="button"
          onClick={() => setStaffSession(null, null)}
          className="px-4 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-bold text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out ({staffUser.name})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-2 space-y-1">
          {navItems
            .filter((n) => n.visible)
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2.5 text-left cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#F7941D] text-white'
                      : 'text-[#172D45] dark:text-[#DCE4EE] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </aside>

        <section className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && metrics && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Total Sales</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                    {formatETB(metrics.total_sales_etb)}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Total Orders</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                    {metrics.total_orders}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Pending Orders</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#E87500] dark:text-[#FFA238] mt-1 tabular-nums">
                    {metrics.pending_orders}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Completed Orders</div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    {metrics.completed_orders}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Total Products</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                    {metrics.total_products}
                  </div>
                </div>
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-medium">Low Stock Alerts (≤10)</div>
                  <div className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400 mt-1 tabular-nums">
                    {metrics.low_stock_count}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
                  <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3">Recent Orders</h2>
                  {adminOrders.length === 0 ? (
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">No orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850] text-xs">
                      {adminOrders.slice(0, 5).map((o) => (
                        <div key={o.id} className="py-2.5 flex justify-between items-center">
                          <div>
                            <div className="font-mono font-bold text-[#172D45] dark:text-[#F1F5F9]">{o.order_number}</div>
                            <div className="text-[#6B7280] dark:text-[#94A3B8]">{o.customer_name} · {o.status}</div>
                          </div>
                          <div className="font-bold text-[#E87500] dark:text-[#FFA238] tabular-nums">{formatETB(o.total_etb)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
                  <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3">Best-Selling & Top QR Scanned</h2>
                  <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850] text-xs">
                    {topQrProducts.map((p) => (
                      <div key={p.id} className="py-2.5 flex justify-between items-center">
                        <div className="truncate pr-3">
                          <div className="font-bold text-[#172D45] dark:text-[#F1F5F9] truncate">{p.name_en}</div>
                          <div className="text-[#6B7280] dark:text-[#94A3B8]">Stock: {p.stock} · {formatETB(p.price_etb)}</div>
                        </div>
                        <span className="font-mono font-bold text-[#E87500] dark:text-[#FFA238] shrink-0 tabular-nums">
                          {p.qr_scan_count} scans
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Product Catalog & Inventory</h2>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="px-4 py-2 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>

              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white dark:bg-[#111E2F] border-2 border-[#F7941D] rounded-xl p-5 space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
                      {editingProduct.id ? `Edit: ${editingProduct.name_en}` : 'Create New Product (Auto-Generates QR)'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs font-semibold text-[#6B7280] dark:text-[#94A3B8] hover:text-[#172D45] dark:hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Product Name (English) *</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name_en || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name_en: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Product Name (Amharic)</label>
                      <input
                        type="text"
                        value={editingProduct.name_am || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name_am: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">SKU *</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.sku || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm font-mono text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Brand *</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.brand || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Category *</label>
                      <select
                        value={editingProduct.category_slug || 'electronics'}
                        onChange={(e) => setEditingProduct({ ...editingProduct, category_slug: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name_en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Stock Quantity *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={editingProduct.stock ?? 0}
                        onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Selling Price (ETB) *</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={editingProduct.price_etb || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, price_etb: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Original Price (ETB, optional)</label>
                      <input
                        type="number"
                        value={editingProduct.original_price_etb ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            original_price_etb: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Description (English)</label>
                      <textarea
                        rows={2}
                        value={editingProduct.description_en || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description_en: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Description (Amharic)</label>
                      <textarea
                        rows={2}
                        value={editingProduct.description_am || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description_am: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Colors (comma-separated)</label>
                      <input
                        type="text"
                        value={colorsInput}
                        onChange={(e) => setColorsInput(e.target.value)}
                        placeholder="Black, Silver"
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Sizes / Options (comma-separated)</label>
                      <input
                        type="text"
                        value={sizesInput}
                        onChange={(e) => setSizesInput(e.target.value)}
                        placeholder="Standard, Large"
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9]">Product Image URLs (one per line) or Upload</label>
                        <label className="px-3 py-1.5 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] inline-flex items-center gap-1 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Images</span>
                          <input type="file" multiple accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        value={imagesInput}
                        onChange={(e) => setImagesInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-xs font-mono text-[#202633] dark:text-[#F1F5F9]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.is_featured)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, is_featured: e.target.checked })}
                        className="accent-[#F7941D]"
                      />
                      <span>Featured</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.is_bestseller)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, is_bestseller: e.target.checked })}
                        className="accent-[#F7941D]"
                      />
                      <span>Best Seller</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.is_tv_featured)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, is_tv_featured: e.target.checked })}
                        className="accent-[#F7941D]"
                      />
                      <span>TV Featured</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.is_deal)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, is_deal: e.target.checked })}
                        className="accent-[#F7941D]"
                      />
                      <span>Today&apos;s Deal</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.is_demo)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, is_demo: e.target.checked })}
                        className="accent-[#F7941D]"
                      />
                      <span>Mark as Demo Item</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
                  >
                    {editingProduct.id ? 'Save Product Changes' : 'Create Product & Generate QR'}
                  </button>
                </form>
              )}

              <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F7F8FA] dark:bg-[#16263A] border-b border-[#E8EBF0] dark:border-[#243850] text-xs font-bold text-[#172D45] dark:text-[#F1F5F9]">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Stock</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EBF0] dark:divide-[#243850]">
                    {adminProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F7F8FA]/60 dark:hover:bg-[#1B2E46]/60">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-9 rounded bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden shrink-0">
                              <SafeImage src={p.images[0]} alt={p.name_en} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-[#172D45] dark:text-[#F1F5F9] truncate max-w-[220px]">{p.name_en}</div>
                              <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">{p.category_slug}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-xs text-[#202633] dark:text-[#DCE4EE]">{p.sku}</td>
                        <td className="p-3 text-right font-bold tabular-nums text-[#172D45] dark:text-[#F1F5F9]">{formatETB(p.price_etb)}</td>
                        <td className="p-3 text-right tabular-nums">
                          <span className={p.stock <= 10 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-[#172D45] dark:text-[#F1F5F9]'}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(p)}
                              className="p-1.5 rounded border border-[#E8EBF0] dark:border-[#243850] text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D]"
                              title="Edit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 rounded border border-[#E8EBF0] dark:border-[#243850] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* QR CODE CENTER */}
          {activeTab === 'qr' && (
            <AdminQrTab
              products={adminProducts}
              productionDomain={siteSettings?.production_domain || 'https://merkatotv.et'}
              logoDataUrl={siteSettings?.logo_data_url}
              lang={lang}
              staffToken={staffToken}
              onRefresh={loadDashboard}
              showToast={showToast}
            />
          )}

          {/* ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Order Management ({filteredOrders.length})</h2>
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order #, Customer, or Phone..."
                  className="px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] w-full sm:w-72"
                />
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-10 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl text-center text-sm text-[#6B7280] dark:text-[#94A3B8]">
                  No orders found.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((o) => (
                    <div key={o.id} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-3">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#E8EBF0] dark:border-[#243850]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#172D45] dark:text-[#F1F5F9]">{o.order_number}</span>
                            <span className="text-xs font-bold text-[#E87500] dark:text-[#FFA238]">· {o.status}</span>
                          </div>
                          <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                            {o.customer_name} · {o.phone} {o.alt_phone ? `/ ${o.alt_phone}` : ''}
                          </div>
                          <div className="text-xs text-[#202633] dark:text-[#DCE4EE] mt-1">
                            Delivery: {o.region}, {o.city} {o.subcity ? `(${o.subcity})` : ''} — {o.address_detail}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9] mr-2 tabular-nums">
                            {formatETB(o.total_etb)}
                          </span>
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                            className="px-3 py-1.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-xs font-semibold bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          {o.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateOrderStatus(o.id, 'Cancelled')}
                              className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-[#6B7280] dark:text-[#94A3B8]">
                        {o.items.map((item, idx) => (
                          <span key={idx} className="bg-[#F7F8FA] dark:bg-[#16263A] px-2.5 py-1 rounded">
                            {item.quantity}× {item.name_en} ({formatETB(item.price_etb)})
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* LIVE TV MANAGEMENT */}
          {activeTab === 'livetv' && tvForm && (
            <form onSubmit={handleSaveTvSettings} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Live TV Broadcast Studio Settings</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">HLS (.m3u8) or MP4 Video Stream URL</label>
                  <input
                    type="text"
                    value={tvForm.stream_url}
                    onChange={(e) => setTvForm({ ...tvForm, stream_url: e.target.value })}
                    placeholder="Leave empty to show broadcast standby display, or enter https://.../stream.m3u8"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm font-mono text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Program Title (English)</label>
                  <input
                    type="text"
                    value={tvForm.program_title_en}
                    onChange={(e) => setTvForm({ ...tvForm, program_title_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Program Title (Amharic)</label>
                  <input
                    type="text"
                    value={tvForm.program_title_am}
                    onChange={(e) => setTvForm({ ...tvForm, program_title_am: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Presenter Name</label>
                  <input
                    type="text"
                    value={tvForm.presenter_name}
                    onChange={(e) => setTvForm({ ...tvForm, presenter_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Featured Live Product</label>
                  <select
                    value={tvForm.featured_product_id || ''}
                    onChange={(e) =>
                      setTvForm({ ...tvForm, featured_product_id: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
                  >
                    {adminProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.sku} — {p.name_en} ({formatETB(p.price_etb)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] cursor-pointer">
                <input
                  type="checkbox"
                  checked={tvForm.is_live}
                  onChange={(e) => setTvForm({ ...tvForm, is_live: e.target.checked })}
                  className="accent-[#F7941D] w-4 h-4"
                />
                <span>Show LIVE Broadcast Indicator on Website</span>
              </label>

              <div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
                >
                  Save Live TV Settings
                </button>
              </div>
            </form>
          )}

          {/* PROMOTIONS & BANNERS */}
          {activeTab === 'promotions' && (
            <div className="space-y-6">
              <form onSubmit={handleAddSlide} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
                <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">Add Homepage Promotional Banner</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newSlideTitleEn}
                    onChange={(e) => setNewSlideTitleEn(e.target.value)}
                    placeholder="Headline (English)"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <input
                    type="text"
                    value={newSlideTitleAm}
                    onChange={(e) => setNewSlideTitleAm(e.target.value)}
                    placeholder="Headline (Amharic)"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <input
                    type="text"
                    value={newSlideSubtitleEn}
                    onChange={(e) => setNewSlideSubtitleEn(e.target.value)}
                    placeholder="Supporting subtitle"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <input
                    type="text"
                    value={newSlideImage}
                    onChange={(e) => setNewSlideImage(e.target.value)}
                    placeholder="Banner image URL"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <input
                    type="text"
                    value={newSlideLink}
                    onChange={(e) => setNewSlideLink(e.target.value)}
                    placeholder="Target route (e.g. /deals)"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#F7941D] text-white text-xs font-bold cursor-pointer"
                >
                  Add Hero Banner
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adminSlides.map((s) => (
                  <div key={s.id} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden flex flex-col">
                    <div className="aspect-[16/7] bg-[#F7F8FA] dark:bg-[#16263A]">
                      <SafeImage src={s.image} alt={s.title_en} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] truncate">{s.title_en}</div>
                        <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] truncate">{s.cta_link}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlide(s.id)}
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS & SUPPORT INQUIRIES */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
                <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3">
                  Registered Customers ({adminCustomers.length})
                </h2>
                {adminCustomers.length === 0 ? (
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">No registered customers yet (guest orders appear in Orders).</p>
                ) : (
                  <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850] text-xs sm:text-sm">
                    {adminCustomers.map((c) => (
                      <div key={c.id} className="py-2.5 flex justify-between">
                        <div>
                          <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{c.name}</span>
                          <span className="text-[#6B7280] dark:text-[#94A3B8] ml-2">{c.phone}</span>
                        </div>
                        <span className="text-xs text-[#6B7280] dark:text-[#94A3B8]">{c.email || '—'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
                <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3 inline-flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#F7941D]" />
                  <span>Customer Inquiries ({adminMessages.length})</span>
                </h2>
                {adminMessages.length === 0 ? (
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">No support inquiries submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {adminMessages.map((m) => (
                      <div key={m.id} className="p-3.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs space-y-1">
                        <div className="flex justify-between font-bold text-[#172D45] dark:text-[#F1F5F9]">
                          <span>{m.name} ({m.phone}) · {m.subject}</span>
                          <span className="text-[#E87500] dark:text-[#FFA238]">{m.status}</span>
                        </div>
                        <p className="text-[#202633] dark:text-[#DCE4EE]">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* REPORTS */}
          {activeTab === 'reports' && metrics && (
            <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-6">
              <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Sales, Inventory & QR Performance Report</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3">Order Status Breakdown</h3>
                  <div className="space-y-2 text-xs tabular-nums">
                    {ORDER_STATUSES.map((st) => {
                      const cnt = adminOrders.filter((o) => o.status === st).length;
                      return (
                        <div key={st} className="flex justify-between py-1 border-b border-[#E8EBF0]/60 dark:border-[#243850]">
                          <span className="text-[#6B7280] dark:text-[#94A3B8]">{st}</span>
                          <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{cnt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3">Low Stock Inventory (≤ 10)</h3>
                  {lowStockList.length === 0 ? (
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">All items have healthy inventory levels.</p>
                  ) : (
                    <div className="space-y-2 text-xs tabular-nums">
                      {lowStockList.map((p) => (
                        <div key={p.id} className="flex justify-between py-1 border-b border-[#E8EBF0]/60 dark:border-[#243850]">
                          <span className="text-[#172D45] dark:text-[#F1F5F9] font-medium truncate pr-2">{p.name_en}</span>
                          <span className="font-bold text-red-600 dark:text-red-400">{p.stock} left</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS & STAFF */}
          {activeTab === 'settings' && siteForm && (
            <div className="space-y-6">
              <form onSubmit={handleSaveSiteSettings} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-5">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Domain, Brand Logo, Contact & Payment Settings</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                      Production Website Domain for Product QR Codes *
                    </label>
                    <input
                      type="url"
                      required
                      value={siteForm.production_domain}
                      onChange={(e) => setSiteForm({ ...siteForm, production_domain: e.target.value })}
                      placeholder="https://merkatotv.et"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm font-mono text-[#202633] dark:text-[#F1F5F9]"
                    />
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mt-1">
                      All broadcast and printable QR codes permanently encode this domain + /product/slug.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Customer Service Phone</label>
                    <input
                      type="text"
                      value={siteForm.business_phone}
                      onChange={(e) => setSiteForm({ ...siteForm, business_phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={siteForm.whatsapp_number}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsapp_number: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Support Email</label>
                    <input
                      type="email"
                      value={siteForm.email}
                      onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Official Merkato TV Logo Upload</label>
                    <div className="flex items-center gap-3">
                      <label className="px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] cursor-pointer hover:border-[#F7941D]">
                        Upload PNG/SVG
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      </label>
                      {siteForm.logo_data_url && (
                        <button
                          type="button"
                          onClick={() => setSiteForm({ ...siteForm, logo_data_url: '' })}
                          className="text-xs text-red-600 dark:text-red-400 underline"
                        >
                          Reset Logo
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Business Address (English)</label>
                    <input
                      type="text"
                      value={siteForm.address_en}
                      onChange={(e) => setSiteForm({ ...siteForm, address_en: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-2">Ethiopian Payment Providers</h3>
                  <div className="space-y-2">
                    {siteForm.payment_providers.map((prov, idx) => (
                      <div key={prov.id} className="p-3 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{prov.name}</span>
                        <div className="flex items-center gap-4 text-[#202633] dark:text-[#DCE4EE]">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={prov.enabled}
                              onChange={(e) => {
                                const copy = [...siteForm.payment_providers];
                                copy[idx] = { ...copy[idx], enabled: e.target.checked };
                                setSiteForm({ ...siteForm, payment_providers: copy });
                              }}
                              className="accent-[#F7941D]"
                            />
                            <span>Enabled at Checkout</span>
                          </label>
                          {prov.id !== 'cod' && (
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={prov.configured}
                                onChange={(e) => {
                                  const copy = [...siteForm.payment_providers];
                                  copy[idx] = { ...copy[idx], configured: e.target.checked };
                                  setSiteForm({ ...siteForm, payment_providers: copy });
                                }}
                                className="accent-[#F7941D]"
                              />
                              <span>Gateway API Configured</span>
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
                >
                  Save Site Settings
                </button>
              </form>

              {/* Staff Role Management */}
              <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">Staff Access & Role-Based Permissions</h2>
                <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850] text-xs sm:text-sm">
                  {adminStaff.map((st) => (
                    <div key={st.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{st.name}</span>
                        <span className="text-[#6B7280] dark:text-[#94A3B8] ml-2">{st.email}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#E87500] dark:text-[#FFA238]">{st.role}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCreateStaff} className="pt-3 border-t border-[#E8EBF0] dark:border-[#243850] grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    placeholder="Staff Name"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <input
                    type="email"
                    required
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    placeholder="Email"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
                  >
                    <option value="Product Manager">Product Manager</option>
                    <option value="Order Manager">Order Manager</option>
                    <option value="Customer Support">Customer Support</option>
                    <option value="Super Administrator">Super Administrator</option>
                  </select>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    placeholder="Password (8+ chars)"
                    className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-4 px-5 py-2.5 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-xs font-bold justify-self-start cursor-pointer"
                  >
                    Add Staff Member
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
