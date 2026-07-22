import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api";
import { normalizeApiList } from "@/lib/list-utils";
import type {
  ApiResponse,
  PaginatedResponse,
  LoginResponse,
  User,
  SiteSetting,
  Product,
  ProductDetail,
  ProductVariation,
  CartResponse,
  Category,
  Slider,
  Promotion,
  Brand,
  Benefit,
  Address,
  Order,
  OrderDetails,
  PaymentGateway,
  Coupon,
  WishlistItem,
  ReturnOrder,
  ReturnReason,
  OverviewStats,
  Page,
  MenuSection,
  CountryCode,
  Country,
  State,
  City,
  Outlet,
  OrderArea,
  AppLanguage,
} from "@/types";

// Auth
export const authApi = {
  login: (data: Record<string, string>) =>
    apiPost<LoginResponse>("auth/login", data),
  logout: () => apiPost("auth/logout"),
  forgotPassword: (data: Record<string, string>) =>
    apiPost("auth/forgot-password", data),
  otpPhone: (data: Record<string, string>) =>
    apiPost("auth/forgot-password/otp-phone", data),
  otpEmail: (data: Record<string, string>) =>
    apiPost("auth/forgot-password/otp-email", data),
  verifyPhone: (data: Record<string, string>) =>
    apiPost("auth/forgot-password/verify-phone", data),
  verifyEmail: (data: Record<string, string>) =>
    apiPost("auth/forgot-password/verify-email", data),
  resetPassword: (data: Record<string, string>) =>
    apiPost<LoginResponse>("auth/forgot-password/reset-password", data),
};

// Profile
export const profileApi = {
  get: () => apiGet<ApiResponse<User>>("profile"),
  update: (data: Partial<User>) => apiPut<ApiResponse<User>>("profile", data),
  changePassword: (data: Record<string, string>) =>
    apiPut("profile/change-password", data),
  changeImage: (formData: FormData) =>
    apiPost("profile/change-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// Settings & Content
export const contentApi = {
  setting: () => apiGet<ApiResponse<SiteSetting>>("frontend/setting"),
  sliders: () =>
    apiGet<ApiResponse<Slider[]>>("frontend/slider", {
      params: {
        paginate: 0,
        order_column: "id",
        order_type: "desc",
        status: 5,
      },
    }),
  promotions: () => apiGet<ApiResponse<Promotion[]>>("frontend/promotion"),
  promotionProducts: (slug: string, params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>(`frontend/promotion/products/${slug}`, { params }),
  brands: () => apiGet<ApiResponse<Brand[]>>("frontend/product-brand"),
  benefits: () => apiGet<ApiResponse<Benefit[]>>("frontend/benefit"),
  pages: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Page[]> | PaginatedResponse<Page>>("frontend/page", { params }),
  page: (slug: string) => apiGet<ApiResponse<Page>>(`frontend/page/show/${slug}`),
  menuSections: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<MenuSection[]> | PaginatedResponse<MenuSection>>(
      "admin/setting/menu-section",
      { params },
    ),
  subscribe: (email: string) => apiPost("frontend/subscriber", { email }),
  languages: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<AppLanguage[]>>("frontend/language", { params }),
  languageShow: (id: number) =>
    apiGet<ApiResponse<AppLanguage>>(`frontend/language/show/${id}`),
  countryCodes: () => apiGet<ApiResponse<CountryCode[]>>("frontend/country-code"),
  countryCode: (code: string) =>
    apiGet<ApiResponse<CountryCode>>(`frontend/country-code/show/${code}`),
};

// Categories
export const categoryApi = {
  list: () => apiGet<ApiResponse<Category[]>>("frontend/product-category"),
  tree: async () => {
    const res = await apiGet<Category[] | ApiResponse<Category[]>>("frontend/product-category/tree");
    return { data: normalizeApiList<Category>(res) };
  },
  show: (slug: string) =>
    apiGet<ApiResponse<Category>>(`frontend/product-category/show/${slug}`),
  ancestors: (slug: string) =>
    apiGet<ApiResponse<Category[]>>(`frontend/product-category/ancestors-and-self/${slug}`),
};

// Products
export const productApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>("frontend/product", { params }),
  categoryWise: async (params?: Record<string, unknown>) => {
    const res = await apiPost<
      ApiResponse<{
        products: Product[];
        current_page?: number;
        last_page?: number;
        per_page?: number;
        total?: number;
        from?: number | null;
        to?: number | null;
        first_page_url?: string | null;
        last_page_url?: string | null;
        prev_page_url?: string | null;
        next_page_url?: string | null;
      }>
    >("frontend/product/category-wise-products", params);
    const payload = res.data;
    const products = Array.isArray(payload?.products) ? payload.products : [];
    return {
      data: products,
      meta: {
        current_page: payload?.current_page ?? 1,
        last_page: payload?.last_page ?? 1,
        per_page: payload?.per_page ?? 12,
        total: payload?.total ?? products.length,
        from: payload?.from ?? null,
        to: payload?.to ?? null,
      },
      links: {
        first: payload?.first_page_url ?? null,
        last: payload?.last_page_url ?? null,
        prev: payload?.prev_page_url ?? null,
        next: payload?.next_page_url ?? null,
      },
    } satisfies PaginatedResponse<Product>;
  },
  show: (slug: string) =>
    apiGet<ApiResponse<ProductDetail>>(`frontend/product/show/${slug}`),
  popular: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>("frontend/product/popular-products", { params }),
  flashSale: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>("frontend/product/flash-sale-products", { params }),
  offers: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>("frontend/product/offer-products", { params }),
  related: (slug: string) =>
    apiGet<ApiResponse<Product[]>>(`frontend/product/related-products/${slug}`),
  initialVariation: (productId: number) =>
    apiGet<ApiResponse<ProductVariation[]>>(`frontend/product/initial-variation/${productId}`),
  childrenVariation: (variationId: number) =>
    apiGet<ApiResponse<ProductVariation[]>>(`frontend/product/children-variation/${variationId}`),
  variationAncestors: (variationId: number) =>
    apiGet<ApiResponse<string>>(`frontend/product/variation/ancestors-and-self/${variationId}`),
  sectionProducts: (slug: string, params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>(`frontend/product-section/products/${slug}`, { params }),
  wishlistProducts: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Product>>("frontend/product/wishlist-products", { params }),
};

// Cart
export const cartApi = {
  list: () => apiGet<CartResponse>("frontend/cart"),
  add: (data: Record<string, unknown>) => apiPost<CartResponse>("frontend/cart", data),
  quantity: (data: Record<string, unknown>) =>
    apiPost<CartResponse>("frontend/cart/quantity", data),
  remove: (productId: number, variationId: number) =>
    apiDelete<CartResponse>(`frontend/cart/${productId}/${variationId}`),
};

export const couponApi = {
  list: () => apiGet<ApiResponse<Coupon[]>>("frontend/coupon"),
};

// Wishlist
export const wishlistApi = {
  list: () => apiGet<ApiResponse<WishlistItem[]>>("frontend/wishlist"),
  toggle: (data: { product_id: number; toggle: boolean }) =>
    apiPost("frontend/wishlist/toggle", data),
};

// Checkout
export const checkoutApi = {
  addresses: () => apiGet<ApiResponse<Address[]>>("frontend/address"),
  createAddress: (data: Partial<Address>) =>
    apiPost<ApiResponse<Address>>("frontend/address", data),
  updateAddress: (id: number, data: Partial<Address>) =>
    apiPut<ApiResponse<Address>>(`frontend/address/${id}`, data),
  deleteAddress: (id: number) => apiDelete(`frontend/address/${id}`),
  paymentGateways: async (params?: Record<string, unknown>) => {
    const res = await apiGet<ApiResponse<PaymentGateway[]> | PaymentGateway[]>(
      "frontend/payment-gateway",
      { params: { status: 5, ...params } },
    );
    return normalizeApiList<PaymentGateway>(res);
  },
  orderAreas: () => apiGet<ApiResponse<OrderArea[]>>("frontend/order-area"),
  outlets: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Outlet[]>>("frontend/outlet", { params: { status: 5, ...params } }),
  checkCoupon: (data: Record<string, unknown>) =>
    apiPost<ApiResponse<Coupon>>("frontend/coupon/coupon-checking", data),
  createOrder: (data: Record<string, unknown>) =>
    apiPost<ApiResponse<Order>>("frontend/order", data),
};

// Orders & Account
export const accountApi = {
  overview: {
    totalOrders: () =>
      apiGet<ApiResponse<{ total_orders: number }>>("frontend/overview/total-orders"),
    completeOrders: () =>
      apiGet<ApiResponse<{ total_completed_orders: number }>>(
        "frontend/overview/total-complete-orders",
      ),
    returnOrders: () =>
      apiGet<ApiResponse<{ total_returned_orders: number }>>(
        "frontend/overview/total-return-orders",
      ),
    walletBalance: () =>
      apiGet<ApiResponse<{ wallet_balance: string }>>("frontend/overview/wallet-balance"),
  },
  orders: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Order>>("frontend/order", { params }),
  order: (id: number) => apiGet<ApiResponse<OrderDetails>>(`frontend/order/show/${id}`),
  changeOrderStatus: (id: number, status: number) =>
    apiPost<ApiResponse<OrderDetails>>(`frontend/order/change-status/${id}`, { status }),
  returnOrders: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<ReturnOrder>>("frontend/return-order", { params }),
  returnOrder: (id: number) =>
    apiGet<ApiResponse<ReturnOrder>>(`frontend/return-order/show/${id}`),
  returnReasons: () => apiGet<ApiResponse<ReturnReason[]>>("frontend/return-reason"),
  requestReturn: (orderId: number, data: Record<string, unknown>) =>
    apiPost(`frontend/return-order/request/${orderId}`, data),
  createReview: (data: FormData) =>
    apiPost("frontend/product-review", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateReview: (id: number, data: FormData) =>
    apiPost(`frontend/product-review/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getReview: (id: number) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`frontend/product-review/${id}`),
};

// Location
export const locationApi = {
  countries: () => apiGet<ApiResponse<Country[]>>("frontend/country-state-city/countries"),
  statesByCountry: (countryName: string) =>
    apiGet<ApiResponse<State[]>>(
      `frontend/country-state-city/states/${encodeURIComponent(countryName)}`,
    ),
  citiesByState: (stateName: string) =>
    apiGet<ApiResponse<City[]>>(
      `frontend/country-state-city/cities/${encodeURIComponent(stateName)}`,
    ),
};

// Cookies
export const cookiesApi = {
  get: () => apiGet<ApiResponse<Record<string, unknown>>>("frontend/cookies"),
  accept: (data: Record<string, unknown>) => apiPost("frontend/cookies", data),
};

// Admin Dashboard
export const adminDashboardApi = {
  totalSales: () => apiGet<ApiResponse<{ total_sales: string }>>("admin/dashboard/total-sales"),
  totalOrders: () => apiGet<ApiResponse<{ total_orders: string }>>("admin/dashboard/total-orders"),
  totalCustomers: () => apiGet<ApiResponse<{ total_customers: string }>>("admin/dashboard/total-customers"),
  totalProducts: () => apiGet<ApiResponse<{ total_products: string }>>("admin/dashboard/total-products"),
  orderStatistics: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<unknown>>("admin/dashboard/order-statistics", { params }),
  salesSummary: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<unknown>>("admin/dashboard/sales-summary", { params }),
  orderSummary: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<unknown>>("admin/dashboard/order-summary", { params }),
  topProducts: () => apiGet<ApiResponse<unknown[]>>("admin/dashboard/top-products"),
  topCustomers: () => apiGet<ApiResponse<unknown[]>>("admin/dashboard/top-customers"),
  customerStates: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<unknown>>("admin/dashboard/customer-states", { params }),
};

export async function fetchOverviewStats(): Promise<OverviewStats> {
  const [totalOrdersRes, completeOrdersRes, returnOrdersRes, walletRes] = await Promise.all([
    accountApi.overview.totalOrders(),
    accountApi.overview.completeOrders(),
    accountApi.overview.returnOrders(),
    accountApi.overview.walletBalance(),
  ]);

  return {
    total_orders: totalOrdersRes.data?.total_orders ?? 0,
    total_complete_orders: completeOrdersRes.data?.total_completed_orders ?? 0,
    total_return_orders: returnOrdersRes.data?.total_returned_orders ?? 0,
    wallet_balance: walletRes.data?.wallet_balance ?? "0",
  };
}
