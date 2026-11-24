export type Language = 'en' | 'am';
export type ThemeMode = 'light' | 'dark';

export type OrderStatus =
  | 'Order Received'
  | 'Order Confirmed'
  | 'Preparing Order'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type StaffRole =
  | 'Super Administrator'
  | 'Product Manager'
  | 'Order Manager'
  | 'Customer Support';

export interface Category {
  id: number;
  slug: string;
  name_en: string;
  name_am: string;
  icon: string;
  image: string;
  sort_order: number;
}

export interface ProductSpec {
  label_en: string;
  label_am: string;
  value: string;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name_en: string;
  name_am: string;
  brand: string;
  category_slug: string;
  price_etb: number;
  original_price_etb: number | null;
  stock: number;
  description_en: string;
  description_am: string;
  specs: ProductSpec[];
  benefits_en: string[];
  benefits_am: string[];
  colors: string[];
  sizes: string[];
  warranty_en: string;
  warranty_am: string;
  images: string[];
  video_url: string;
  is_featured: boolean;
  is_bestseller: boolean;
  is_tv_featured: boolean;
  tv_program_note: string;
  is_deal: boolean;
  deal_expires_at: string | null;
  rating: number;
  review_count: number;
  is_demo: boolean;
  qr_token: string;
  qr_scan_count: number;
  qr_generated_at: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface OrderItem {
  product_id: number;
  slug: string;
  sku: string;
  name_en: string;
  name_am: string;
  price_etb: number;
  quantity: number;
  color?: string;
  size?: string;
  image: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note: string;
  timestamp: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number | null;
  customer_name: string;
  phone: string;
  alt_phone: string;
  region: string;
  city: string;
  subcity: string;
  woreda: string;
  address_detail: string;
  instructions: string;
  payment_method: string;
  payment_status: string;
  status: OrderStatus;
  subtotal_etb: number;
  delivery_fee_etb: number;
  total_etb: number;
  items: OrderItem[];
  status_history: OrderStatusHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export interface TVScheduleItem {
  id: string;
  time_label: string;
  title_en: string;
  title_am: string;
  presenter: string;
  product_slug?: string;
}

export interface TVRecordedProgram {
  id: string;
  title_en: string;
  title_am: string;
  presenter: string;
  duration: string;
  video_url: string;
  thumbnail: string;
  product_slug?: string;
  broadcast_date: string;
}

export interface TVSettings {
  stream_url: string;
  program_title_en: string;
  program_title_am: string;
  presenter_name: string;
  presenter_title: string;
  featured_product_id: number | null;
  is_live: boolean;
  schedule: TVScheduleItem[];
  recorded_programs: TVRecordedProgram[];
}

export interface HeroSlide {
  id: number;
  title_en: string;
  title_am: string;
  subtitle_en: string;
  subtitle_am: string;
  badge_en: string;
  badge_am: string;
  image: string;
  cta_label_en: string;
  cta_label_am: string;
  cta_link: string;
  active: boolean;
}

export interface DeliveryZone {
  id: string;
  region: string;
  city: string;
  fee_etb: number;
  estimated_days: string;
  active: boolean;
}

export interface PaymentProviderConfig {
  id: string;
  name: string;
  name_am: string;
  enabled: boolean;
  configured: boolean;
  instructions_en: string;
  instructions_am: string;
}

export interface SiteSettings {
  production_domain: string;
  business_phone: string;
  whatsapp_number: string;
  email: string;
  address_en: string;
  address_am: string;
  hours_en: string;
  hours_am: string;
  logo_data_url: string;
  delivery_zones: DeliveryZone[];
  payment_providers: PaymentProviderConfig[];
}

export interface SavedAddress {
  id: string;
  label: string;
  region: string;
  city: string;
  subcity: string;
  woreda: string;
  address_detail: string;
  instructions: string;
}

export interface CustomerUser {
  id: number;
  name: string;
  phone: string;
  email: string;
  saved_addresses: SavedAddress[];
  created_at: string;
}

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: StaffRole;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}
