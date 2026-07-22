export interface ApiResponse<T> {
  data: T;
  status?: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  country_code: string;
  image: string;
  balance: number | string;
  currency_balance?: string;
  role_id: number;
  customer_limit_money: number;
  customer_limit_piece: number;
  currency?: Currency;
  currency_code?: string;
  currency_symbol?: string;
  currency_position?: number;
}

export interface Permission {
  id: number;
  title: string;
  name: string;
  url: string;
  access: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  language: string;
  url: string;
  icon: string;
  status: number;
  parent: number;
  type: number;
  priority: number;
  children?: MenuItem[];
}

export interface Currency {
  id: number;
  name: string;
  symbol: string;
  code: string;
  position: number;
}

export interface SiteSetting {
  site_title: string;
  site_copyright: string;
  site_logo: string;
  site_footer_logo: string;
  site_favicon: string;
  site_digit_after_decimal_point: number;
  site_default_currency_symbol: string;
  site_currency_position?: number;
  site_default_currency_position?: number;
  site_cash_on_delivery: number;
  site_online_payment_gateway: number;
  site_language_switch: number;
  site_default_language?: number;
  site_email_verification?: number;
  site_phone_verification?: number;
  shipping_setup_method: number;
  shipping_setup_flat_rate_wise_cost: number;
  shipping_setup_area_wise_default_cost: number;
  company_country_code: string;
  company_name?: string;
  company_address?: string;
  company_email?: string;
  company_calling_code?: string;
  company_phone?: string;
  site_android_app_link?: string;
  site_ios_app_link?: string;
  image_play_store?: string;
  image_app_store?: string;
  theme_logo: string;
  theme_favicon_logo?: string;
  theme_footer_logo: string;
  image_confirm?: string;
  social_media_facebook?: string;
  social_media_youtube?: string;
  social_media_instagram?: string;
  social_media_twitter?: string;
}

export interface AppLanguage {
  id: number;
  name: string;
  code: string;
  image?: string;
  display_mode?: number;
  status?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  cover: string;
  image?: string;
  currency_price: string;
  discounted_price?: string;
  is_offer: boolean;
  is_soon?: boolean;
  stock: number;
  wishlist: boolean;
  rating_star?: number;
  rating_star_count?: number;
  unit?: string;
  variations?: ProductVariation[];
}

export interface ProductDetail extends Product {
  description: string;
  details?: string;
  images: string[];
  price: number;
  old_price: number;
  old_currency_price?: string;
  currency_code?: string;
  currency_symbol?: string;
  currency_position?: number;
  sku: string;
  taxes: Tax[];
  shipping: ShippingInfo;
  reviews: Review[];
  related_products: Product[];
  other_products?: Product[];
  limit_status?: boolean;
}

export interface ProductVariation {
  id: number;
  product_id: number;
  sku: string;
  price: number;
  old_price: number;
  currency_price?: string;
  old_currency_price?: string;
  stock: number;
  product_attribute_name: string;
  product_attribute_option_name: string;
  children?: ProductVariation[];
}

export interface Tax {
  id: number;
  name: string;
  code: string;
  tax_rate: number;
  tax_amount?: number;
}

export interface ShippingInfo {
  shipping_type: number;
  shipping_cost: number;
  is_product_quantity_multiply: number;
}

export interface Review {
  id: number;
  star: number;
  review: string;
  user: { name: string; image: string };
  created_at: string;
}

export interface CartItem {
  id?: number;
  name: string;
  product_id: number;
  image: string;
  variation_names: string;
  variation_id: number;
  sku: string;
  stock: number;
  taxes: Tax[];
  shipping: ShippingInfo;
  quantity: number;
  discount: number;
  price: number;
  old_price: number;
  total_tax: number;
  subtotal: number;
  total: number;
  total_price: number;
  limit_status: boolean;
}

export interface CartResponse {
  status: boolean;
  message: string;
  show_message: boolean;
  data: CartItem[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  thumb: string;
  children?: Category[];
}

export interface Slider {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string | null;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
}

export interface Promotion {
  id: number;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  image: string;
}

export interface Benefit {
  id: number;
  title: string;
  description: string;
  image: string;
}

export interface Address {
  id: number;
  full_name: string;
  email: string;
  country_code: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  zip_code: string;
  address: string;
}

export interface Order {
  id: number;
  order_serial_no: string;
  order_date?: string;
  order_datetime?: string;
  order_type?: number;
  order_status?: number;
  status?: number;
  status_name?: string;
  payment_status: number;
  payment_method?: string;
  order_items?: number;
  subtotal?: number;
  discount?: number;
  tax?: number;
  shipping_charge?: number;
  total?: number;
  total_currency_price?: string;
  total_amount_price?: string;
  order_products?: OrderProduct[];
}

export interface OrderAddress extends Address {
  address_type: number;
}

export interface OutletAddress {
  id: number;
  name: string;
  email: string;
  phone: string;
  country_code: string;
  country?: string;
  city: string;
  state: string;
  zip_code: string;
  address: string;
}

export interface OrderProductTax {
  tax_name: string;
  tax_rate: number;
}

export interface OrderProduct {
  id: number;
  product_id?: number;
  product_name: string;
  product_image: string;
  product_slug?: string;
  variation_names?: string;
  quantity: number;
  price?: number;
  total?: number;
  subtotal_currency_price?: string;
  total_currency_price?: string;
  currency_price?: string;
  product_user_review?: boolean;
  product_user_review_id?: number;
  product_tax?: OrderProductTax[];
}

export interface OrderDetails extends Order {
  order_time?: string;
  order_datetime?: string;
  payment_method_name?: string;
  return_and_refund?: boolean;
  subtotal_currency_price?: string;
  tax_currency_price?: string;
  discount_currency_price?: string;
  shipping_charge_currency_price?: string;
  total_currency_price?: string;
  order_address?: OrderAddress[];
  outlet_address?: OutletAddress | null;
  user?: User;
}

export interface PaymentGateway {
  id: number;
  name: string;
  slug: string;
  image: string;
  status: number;
}

export interface Coupon {
  id: number;
  code: string;
  description?: string;
  discount: number;
  convert_discount: number;
  currency_discount?: string;
  convert_start_date?: string;
  convert_end_date?: string;
}

export type WishlistItem = Product;

export interface ReturnOrder {
  id: number;
  order_serial_no?: string;
  reference_no?: string;
  return_status?: number;
  total: number;
  total_currency_price?: string;
  total_amount_price?: string;
  total_currency?: string;
  created_at?: string;
  converted_date?: string;
  date?: string;
  reason?: string;
}

export interface ReturnReason {
  id: number;
  title: string;
}

export interface OverviewStats {
  total_orders: number;
  total_complete_orders: number;
  total_return_orders: number;
  wallet_balance: string;
}

export interface Page {
  id: number;
  title: string;
  slug: string;
  description: string;
  menu_section_id?: number | string;
  status?: number;
}

export interface MenuSectionTranslation {
  language_id: number;
  language_code: string;
  name: string;
}

export interface MenuSection {
  id: number;
  name: string;
  translations?: MenuSectionTranslation[];
}

export interface CountryCode {
  id: number | string;
  calling_code: string;
  flag_emoji: string;
  code: string;
  country_name?: string;
}

export interface Country {
  id: number;
  name: string;
  code: string;
}

export interface State {
  id: number;
  name: string;
  country_id: number;
}

export interface City {
  id: number;
  name: string;
  state_id: number;
}

export interface Outlet {
  id: number;
  name: string;
  address: string;
  city?: string;
  state?: string;
  zip_code?: string;
}

export interface OrderArea {
  id: number;
  country: string;
  state: string;
  city: string;
  shipping_cost: number;
}

export interface LoginResponse {
  token: string;
  user: User;
  message: string;
  menu?: MenuItem[];
  permission?: Permission[];
  defaultPermission?: Permission;
}

export interface DashboardStat {
  total_sales?: string | number;
  total_orders?: string | number;
  total_customers?: string | number;
  total_products?: string | number;
}

export interface ApiError {
  errors?: Record<string, string[] | string>;
  message?: string;
  status?: boolean;
}
