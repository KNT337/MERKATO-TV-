export const ADMIN_ROLES = [
  'Owner / Super Admin',
  'General Manager',
  'Product Manager',
  'Order Manager',
  'TV Producer',
  'Customer Support',
  'Accountant',
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  'dashboard.view',
  'products.manage',
  'categories.manage',
  'inventory.manage',
  'orders.view',
  'orders.manage',
  'customers.view',
  'tv.manage',
  'qr.manage',
  'promotions.manage',
  'payments.view',
  'payments.manage',
  'delivery.manage',
  'reports.view',
  'staff.manage',
  'settings.view',
  'settings.manage',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const PERMISSION_LABELS: Record<AdminPermission, string> = {
  'dashboard.view': 'View Dashboard & Overview',
  'products.manage': 'Manage Products',
  'categories.manage': 'Manage Categories',
  'inventory.manage': 'Manage Inventory & Stock',
  'orders.view': 'View Orders',
  'orders.manage': 'Update & Fulfill Orders',
  'customers.view': 'View Customers & Inquiries',
  'tv.manage': 'Manage Live TV Broadcasts',
  'qr.manage': 'Manage QR Codes & Scans',
  'promotions.manage': 'Manage Promotions & Banners',
  'payments.view': 'View Payment Records',
  'payments.manage': 'Configure Payment Providers',
  'delivery.manage': 'Manage Delivery Zones',
  'reports.view': 'View Financial & Sales Reports',
  'staff.manage': 'Manage Administrators & Roles (Owner Only)',
  'settings.view': 'View Site Settings',
  'settings.manage': 'Edit Site & Domain Settings',
};

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  effective_permissions: AdminPermission[];
  is_active: boolean;
  created_at?: string;
}

export interface AdminOverviewMetrics {
  total_sales_etb: number;
  todays_revenue_etb: number;
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  total_customers: number;
  total_products: number;
  low_stock_count: number;
  total_qr_scans: number;
}

export interface DailySalesPoint {
  date: string;
  revenue_etb: number;
  orders_count: number;
}

export interface OrderStatusBreakdownPoint {
  status: string;
  count: number;
}

export interface BestSellingProductItem {
  product_id: number;
  name_en: string;
  sku: string;
  units_sold: number;
  revenue_etb: number;
  stock: number;
}

export interface LowStockProductItem {
  id: number;
  name_en: string;
  sku: string;
  category_slug: string;
  stock: number;
  price_etb: number;
}

export interface RecentActivityItem {
  id: string;
  type: 'order' | 'inquiry' | 'admin';
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface AdminOverviewPayload {
  metrics: AdminOverviewMetrics;
  charts: {
    daily_sales: DailySalesPoint[];
    order_status_breakdown: OrderStatusBreakdownPoint[];
  };
  best_selling_products: BestSellingProductItem[];
  low_stock_products: LowStockProductItem[];
  recent_activity: RecentActivityItem[];
  module_counts: {
    products: number;
    categories: number;
    orders: number;
    customers: number;
    low_stock: number;
    qr_scans: number;
    promotions: number;
    delivery_zones: number;
    payment_providers: number;
    staff: number;
    messages: number;
    reviews: number;
  };
  staff: AdminUser[];
}

export interface AdminRouteMeta {
  path: string;
  label: string;
  group: 'Core' | 'Catalog' | 'Operations' | 'Broadcast' | 'System';
  description: string;
  requiredPermissions: AdminPermission[];
  ownerOnly?: boolean;
  metricKey?: keyof AdminOverviewPayload['module_counts'];
  metricLabel?: string;
}

export const ADMIN_ROUTES: AdminRouteMeta[] = [
  {
    path: '/admin',
    label: 'Dashboard Overview',
    group: 'Core',
    description: 'Live revenue, orders, inventory alerts, QR scans, and sales charts.',
    requiredPermissions: ['dashboard.view'],
  },
  {
    path: '/admin/products',
    label: 'Products',
    group: 'Catalog',
    description: 'Product catalog listings, pricing in ETB, and media management.',
    requiredPermissions: ['products.manage'],
    metricKey: 'products',
    metricLabel: 'Catalog Products in DB',
  },
  {
    path: '/admin/categories',
    label: 'Categories',
    group: 'Catalog',
    description: 'Bilingual category taxonomy and storefront sort ordering.',
    requiredPermissions: ['categories.manage'],
    metricKey: 'categories',
    metricLabel: 'Categories in DB',
  },
  {
    path: '/admin/inventory',
    label: 'Inventory',
    group: 'Catalog',
    description: 'Warehouse stock tracking and low-stock replenishment thresholds.',
    requiredPermissions: ['inventory.manage'],
    metricKey: 'low_stock',
    metricLabel: 'Low Stock Alerts (≤ 10)',
  },
  {
    path: '/admin/orders',
    label: 'Orders',
    group: 'Operations',
    description: 'Customer order queue, verification, and status lifecycle tracking.',
    requiredPermissions: ['orders.view', 'orders.manage'],
    metricKey: 'orders',
    metricLabel: 'Total Orders in DB',
  },
  {
    path: '/admin/customers',
    label: 'Customers',
    group: 'Operations',
    description: 'Registered shopper profiles, order history, and support inquiries.',
    requiredPermissions: ['customers.view'],
    metricKey: 'customers',
    metricLabel: 'Registered Customers',
  },
  {
    path: '/admin/delivery',
    label: 'Delivery',
    group: 'Operations',
    description: 'Ethiopian regional delivery zones, ETAs, and courier fee tiers.',
    requiredPermissions: ['delivery.manage'],
    metricKey: 'delivery_zones',
    metricLabel: 'Configured Delivery Zones',
  },
  {
    path: '/admin/payments',
    label: 'Payments',
    group: 'Operations',
    description: 'Telebirr, CBE Birr, Chapa, bank transfer, and COD reconciliations.',
    requiredPermissions: ['payments.view', 'payments.manage'],
    metricKey: 'payment_providers',
    metricLabel: 'Payment Methods Configured',
  },
  {
    path: '/admin/tv-control',
    label: 'TV Control',
    group: 'Broadcast',
    description: 'Live broadcast stream URL, presenter schedule, and featured TV product.',
    requiredPermissions: ['tv.manage'],
  },
  {
    path: '/admin/qr-management',
    label: 'QR Management',
    group: 'Broadcast',
    description: 'On-screen TV QR code generation, permanent slugs, and scan telemetry.',
    requiredPermissions: ['qr.manage'],
    metricKey: 'qr_scans',
    metricLabel: 'Recorded QR Scans',
  },
  {
    path: '/admin/promotions',
    label: 'Promotions',
    group: 'Broadcast',
    description: 'Homepage hero slides, announcement bar, and featured TV deals.',
    requiredPermissions: ['promotions.manage'],
    metricKey: 'promotions',
    metricLabel: 'Promotional Slides',
  },
  {
    path: '/admin/reports',
    label: 'Reports',
    group: 'System',
    description: 'Revenue statements, product performance, and operational exports.',
    requiredPermissions: ['reports.view'],
    metricKey: 'orders',
    metricLabel: 'Orders Analyzed',
  },
  {
    path: '/admin/staff',
    label: 'Staff & Roles',
    group: 'System',
    description: 'Create administrators and assign 7-tier role permissions (Owner only).',
    requiredPermissions: ['staff.manage'],
    ownerOnly: true,
    metricKey: 'staff',
    metricLabel: 'Administrator Accounts',
  },
  {
    path: '/admin/settings',
    label: 'Settings',
    group: 'System',
    description: 'Domain configuration, hotline phone numbers, WhatsApp, and store identity.',
    requiredPermissions: ['settings.view', 'settings.manage'],
  },
];
