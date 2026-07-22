import { api, apiGet, apiPost, apiPut, apiDelete } from "@/lib/api";
import type { ApiResponse, PaginatedResponse } from "@/types";
import { ORDER_TYPE_POS, STATUS, ROLE_CUSTOMER, buildQuery } from "@/lib/admin-enums";

// ─── Products ───
export const adminProductApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/product", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/product/show/${id}`),
  /** Edit form needs ProductAdminResource fields (IDs, flat prices, taxes) — same as Vue list row. */
  forEdit: async (id: number | string) => {
    const showRes = await apiGet<ApiResponse<Record<string, unknown>>>(`admin/product/show/${id}`);
    const sku = showRes.data?.sku;

    if (sku) {
      const skuRes = await apiGet<PaginatedResponse<Record<string, unknown>>>("admin/product", {
        params: { sku: String(sku), paginate: 1, per_page: 20 },
      });
      const fromSku = (skuRes.data || []).find((p) => String(p.id) === String(id));
      if (fromSku) return { data: fromSku };
    }

    let page = 1;
    let lastPage = 1;
    while (page <= lastPage && page <= 100) {
      const listRes = await apiGet<PaginatedResponse<Record<string, unknown>>>("admin/product", {
        params: { paginate: 1, per_page: 100, page, order_column: "id", order_type: "asc" },
      });
      lastPage = listRes.meta?.last_page ?? 1;
      const found = (listRes.data || []).find((p) => String(p.id) === String(id));
      if (found) return { data: found };
      page += 1;
    }

    return showRes;
  },
  create: (data: Record<string, unknown>) => apiPost("admin/product", data),
  update: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/product/${id}`, data),
  delete: (id: number | string) => apiDelete(`admin/product/${id}`),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/product/export", { params, responseType: "blob" }),
  generateSku: () => apiGet<ApiResponse<{ sku?: string; product_sku?: string }>>("admin/product/generate-sku"),
  categories: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/setting/product-category/depth-tree"),
  brands: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/product-brand", { params }),
  units: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/unit", { params }),
  taxes: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/tax", { params }),
  barcodes: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Record<string, unknown>[]>>("admin/setting/barcode", { params }),
  purchasableProducts: () =>
    apiGet<ApiResponse<Record<string, unknown>[]>>("admin/product/purchasable-product"),
  initialVariation: (productId: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/product/initial-variation/${productId}`),
  childrenVariation: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/product/children-variation/${id}`),
  variationAncestors: (id: number | string) =>
    apiGet<ApiResponse<string>>(`admin/product/variation/ancestors-and-self/${id}`),
  languages: () =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/language", {
      params: { order_column: "id", order_type: "asc", status: 5 },
    }),
};

// ─── Online Orders ───
const ONLINE_ORDER_LIST_DEFAULTS = {
  excepts: ORDER_TYPE_POS,
  active: STATUS.ACTIVE,
  order_by: "desc",
};

export const adminOnlineOrderApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/online-order", {
      params: { ...ONLINE_ORDER_LIST_DEFAULTS, ...params },
    }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/online-order/show/${id}`),
  changeStatus: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/online-order/change-status/${id}`, data),
  changePaymentStatus: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/online-order/change-payment-status/${id}`, data),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/online-order/export", {
      params: { ...ONLINE_ORDER_LIST_DEFAULTS, ...params },
      responseType: "blob",
    }),
  users: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/users"),
};

// ─── Customers ───
export const adminCustomerApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/customer", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/customer/show/${id}`),
  create: (data: Record<string, unknown>) => apiPost("admin/customer", data),
  update: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/customer/${id}`, data),
  delete: (id: number | string) => apiDelete(`admin/customer/${id}`),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/customer/export", { params, responseType: "blob" }),
  orders: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/customer/my-order/${id}`),
  addresses: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/customer/address/${id}`),
  changePassword: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/customer/change-password/${id}`, data),
  priceLists: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/price-lists", { params }),
  countryCodes: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/country-code"),
  company: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/company"),
};

// ─── Reports ───
export const adminSalesReportApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/sales-report", { params }),
  overview: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Record<string, unknown>>>("admin/sales-report/overview", { params }),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/sales-report/export", { params, responseType: "blob" }),
  exportPdf: (params?: Record<string, unknown>) =>
    api.get("admin/sales-report/export-pdf", { params, responseType: "blob" }),
};

export const adminProductsReportApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/products-report", { params }),
  overview: (params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Record<string, unknown>>>("admin/products-report/overview", { params }),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/products-report/export", { params, responseType: "blob" }),
  exportPdf: (params?: Record<string, unknown>) =>
    api.get("admin/products-report/export-pdf", { params, responseType: "blob" }),
};

export const adminCreditReportApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/credit-balance-report", { params }),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/credit-balance-report/export", { params, responseType: "blob" }),
  exportPdf: (params?: Record<string, unknown>) =>
    api.get("admin/credit-balance-report/export-pdf", { params, responseType: "blob" }),
};

// ─── Settings ───
function createSettingsCrudApi(basePath: string, opts?: { updateMethod?: "put" | "post"; updatePath?: (id: number | string) => string }) {
  return {
    list: (params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>(basePath, { params }),
    show: (id: number | string) =>
      apiGet<ApiResponse<Record<string, unknown>>>(`${basePath}/show/${id}`),
    create: (data: Record<string, unknown>) => apiPost(basePath, data),
    update: (id: number | string, data: Record<string, unknown>) => {
      const path = opts?.updatePath ? opts.updatePath(id) : `${basePath}/${id}`;
      return opts?.updateMethod === "post" ? apiPost(path, data) : apiPut(path, data);
    },
    delete: (id: number | string) => apiDelete(`${basePath}/${id}`),
  };
}

export const adminSettingsApi = {
  company: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/company"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/company", data),
  },
  site: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/site"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/site", data),
  },
  theme: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/theme"),
    update: (formData: FormData) =>
      apiPost("admin/setting/theme", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
  },
  mail: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/mail"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/mail", data),
  },
  otp: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/otp"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/otp", data),
  },
  notification: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/notification"),
    update: (formData: FormData) =>
      apiPost("admin/setting/notification", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
  },
  socialMedia: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/social-media"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/social-media", data),
  },
  cookies: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/cookies"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/cookies", data),
  },
  shippingSetup: {
    get: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/shipping-setup"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/shipping-setup", data),
  },
  notificationAlert: {
    get: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/setting/notification-alert"),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/notification-alert", data),
  },
  smsGateway: {
    list: (params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/sms-gateway", { params }),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/sms-gateway", data),
  },
  paymentGateway: {
    list: (params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/payment-gateway", { params }),
    update: (data: Record<string, unknown>) => apiPut("admin/setting/payment-gateway", data),
  },
  orderArea: createSettingsCrudApi("admin/setting/order-area"),
  analytic: createSettingsCrudApi("admin/setting/analytic"),
  country: {
    ...createSettingsCrudApi("admin/country"),
    listAll: () =>
      apiGet<PaginatedResponse<Record<string, unknown>>>("admin/country", {
        params: { paginate: 0, order_column: "name", order_type: "asc" },
      }),
  },
  state: {
    ...createSettingsCrudApi("admin/state"),
    byCountry: (country: string) =>
      apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/state/states/${encodeURIComponent(country)}`),
  },
  city: {
    ...createSettingsCrudApi("admin/city"),
    byState: (state: string) =>
      apiGet<ApiResponse<Record<string, unknown>[]>>(`admin/city/cities/${encodeURIComponent(state)}`),
  },
  timezone: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/timezone"),
  currency: () => apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/currency"),
  language: () => apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/language"),
  pages: () => apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/page", { params: { status: 5 } }),
  countryCode: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/country-code"),
  keyValue: {
    get: (endpoint: string) => apiGet<ApiResponse<Record<string, unknown>>>(endpoint),
    update: (endpoint: string, data: Record<string, unknown>, method: "put" | "post" = "put") =>
      method === "post" ? apiPost(endpoint, data) : apiPut(endpoint, data),
  },
  crud: createSettingsCrudApi,
};

export const adminProductCategoryApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/product-category", { params }),
  depthTree: () =>
    apiGet<ApiResponse<Record<string, unknown>[]>>("admin/setting/product-category/depth-tree"),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/product-category/show/${id}`),
  create: (formData: FormData) =>
    apiPost("admin/setting/product-category", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/setting/product-category/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number | string) => apiDelete(`admin/setting/product-category/${id}`),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/setting/product-category/export", { params, responseType: "blob" }),
  downloadSample: () =>
    api.get("admin/setting/product-category/download-attachment", { responseType: "blob" }),
  import: (formData: FormData) =>
    apiPost("admin/setting/product-category/import/file", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  exportTranslations: () =>
    api.get("admin/setting/product-category/export-translations", { responseType: "blob" }),
  downloadTranslationSample: () =>
    api.get("admin/setting/product-category/download-translation-sample", { responseType: "blob" }),
  importTranslations: (formData: FormData) =>
    apiPost("admin/setting/product-category/import-translations", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changeLangImage: (id: number | string, formData: FormData) =>
    apiPost(`admin/setting/product-category/change-lang-image/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export const adminProductAttributeApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/product-attribute", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/product-attribute/show/${id}`),
  create: (data: Record<string, unknown>) => apiPost("admin/setting/product-attribute", data),
  update: (id: number | string, data: Record<string, unknown>) =>
    apiPut(`admin/setting/product-attribute/${id}`, data),
  delete: (id: number | string) => apiDelete(`admin/setting/product-attribute/${id}`),
  export: () => api.get("admin/setting/product-attribute/export", { responseType: "blob" }),
  downloadSample: () => api.get("admin/setting/product-attribute/download-sample", { responseType: "blob" }),
  import: (formData: FormData) =>
    apiPost("admin/setting/product-attribute/import/file", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export const adminProductAttributeOptionApi = {
  list: (attributeId: number | string, params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>(`admin/setting/product-attribute-option/${attributeId}`, { params }),
  show: (attributeId: number | string, id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/product-attribute-option/${attributeId}/show/${id}`),
  create: (attributeId: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/setting/product-attribute-option/${attributeId}`, data),
  update: (attributeId: number | string, id: number | string, data: Record<string, unknown>) =>
    apiPut(`admin/setting/product-attribute-option/${attributeId}/${id}`, data),
  delete: (attributeId: number | string, id: number | string) =>
    apiDelete(`admin/setting/product-attribute-option/${attributeId}/${id}`),
  export: (attributeId: number | string) =>
    api.get(`admin/setting/product-attribute-option/${attributeId}/export`, { responseType: "blob" }),
  downloadSample: (attributeId: number | string) =>
    api.get(`admin/setting/product-attribute-option/${attributeId}/download-sample`, { responseType: "blob" }),
  import: (attributeId: number | string, formData: FormData) =>
    apiPost(`admin/setting/product-attribute-option/${attributeId}/import/file`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export async function downloadBlob(response: { data: Blob }, filename: string) {
  const url = window.URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

function createAdminCrudApi(basePath: string) {
  return {
    list: (params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>(basePath, { params }),
    show: (id: number | string) =>
      apiGet<ApiResponse<Record<string, unknown>>>(`${basePath}/show/${id}`),
    delete: (id: number | string) => apiDelete(`${basePath}/${id}`),
    export: (params?: Record<string, unknown>) =>
      api.get(`${basePath}/export`, { params, responseType: "blob" }),
  };
}

// ─── Inventory & Orders ───
export const adminPurchaseApi = {
  ...createAdminCrudApi("admin/purchase"),
  edit: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/purchase/edit/${id}`),
  create: (formData: FormData) =>
    apiPost("admin/purchase", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/purchase/update/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};
export const adminSupplierApi = {
  list: () =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/supplier", {
      params: { order_column: "id", order_type: "asc" },
    }),
};

export const adminOutletApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/outlet", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/outlet/show/${id}`),
  create: (data: Record<string, unknown>) => apiPost("admin/setting/outlet", data),
  update: (id: number | string, data: Record<string, unknown>) =>
    apiPut(`admin/setting/outlet/${id}`, data),
  delete: (id: number | string) => apiDelete(`admin/setting/outlet/${id}`),
  countryCodes: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/country-code"),
};

export const adminSliderApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/slider", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/slider/show/${id}`),
  create: (formData: FormData) =>
    apiPost("admin/setting/slider", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/setting/slider/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number | string) => apiDelete(`admin/setting/slider/${id}`),
  categories: () => adminProductCategoryApi.depthTree(),
  languages: () => adminProductApi.languages(),
};
export const adminStockApi = createAdminCrudApi("admin/stock");
export const adminDamageApi = createAdminCrudApi("admin/damage");
export const adminReturnOrderApi = createAdminCrudApi("admin/return-order");
export const adminReturnAndRefundApi = createAdminCrudApi("admin/return-and-refund");
export const adminTransactionApi = createAdminCrudApi("admin/transaction");

// ─── Marketing ───
export const adminPromotionApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/promotion", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/promotion/show/${id}`),
  create: (formData: FormData) =>
    apiPost("admin/promotion", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/promotion/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number | string) => apiDelete(`admin/promotion/${id}`),
  export: (params?: Record<string, unknown>) =>
    api.get("admin/promotion/export", { params, responseType: "blob" }),
  changeImage: (id: number | string, formData: FormData) =>
    apiPost(`admin/promotion/change-image/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changeLangImage: (id: number | string, formData: FormData) =>
    apiPost(`admin/promotion/change-lang-image/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  products: {
    list: (promotionId: number | string, params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>(`admin/promotion/product/${promotionId}`, { params }),
    add: (promotionId: number | string, data: Record<string, unknown>) =>
      apiPost(`admin/promotion/product/${promotionId}`, data),
    delete: (promotionId: number | string, productId: number | string) =>
      apiDelete(`admin/promotion/product/${promotionId}/${productId}`),
  },
  pages: () =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/page", {
      params: { order_column: "id", order_type: "asc", status: 5 },
    }),
};
export const adminProductSectionApi = createAdminCrudApi("admin/product-section");
export const adminCouponApi = createAdminCrudApi("admin/coupon");

// ─── Users ───
function createUserAdminApi(basePath: string) {
  return {
    list: (params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>(basePath, { params }),
    show: (id: number | string) =>
      apiGet<ApiResponse<Record<string, unknown>>>(`${basePath}/show/${id}`),
    create: (data: Record<string, unknown>) => apiPost(basePath, data),
    update: (id: number | string, data: Record<string, unknown>) =>
      apiPut(`${basePath}/${id}`, data),
    delete: (id: number | string) => apiDelete(`${basePath}/${id}`),
    export: (params?: Record<string, unknown>) =>
      api.get(`${basePath}/export`, { params, responseType: "blob" }),
    changePassword: (id: number | string, data: Record<string, unknown>) =>
      apiPost(`${basePath}/change-password/${id}`, data),
    changeImage: (id: number | string, formData: FormData) =>
      apiPost(`${basePath}/change-image/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    orders: (id: number | string, params?: Record<string, unknown>) =>
      apiGet<PaginatedResponse<Record<string, unknown>>>(`${basePath}/my-order/${id}`, { params }),
    addresses: (id: number | string) =>
      apiGet<ApiResponse<Record<string, unknown>[]>>(`${basePath}/address/${id}`),
    countryCodes: () => apiGet<ApiResponse<Record<string, unknown>[]>>("admin/country-code"),
    company: () => apiGet<ApiResponse<Record<string, unknown>>>("admin/setting/company"),
  };
}

export const adminRoleApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/role", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/role/show/${id}`),
  create: (data: Record<string, unknown>) => apiPost("admin/setting/role", data),
  update: (id: number | string, data: Record<string, unknown>) =>
    apiPut(`admin/setting/role/${id}`, data),
  delete: (id: number | string) => apiDelete(`admin/setting/role/${id}`),
  permissions: (roleId: number | string) =>
    apiGet<ApiResponse<PermissionNode[]>>(`admin/setting/permission/${roleId}`),
  updatePermissions: (roleId: number | string, permissions: number[]) =>
    apiPut(`admin/setting/permission/${roleId}`, { permissions }),
};

export type PermissionNode = {
  id: number;
  title: string;
  access?: boolean;
  children?: PermissionNode[];
};

export type LanguageFileItem = { name: string; path: string };

export const adminLanguageApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/language", { params }),
  show: (id: number | string) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/setting/language/show/${id}`),
  create: (formData: FormData) =>
    apiPost("admin/setting/language", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/setting/language/update/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number | string) => apiDelete(`admin/setting/language/${id}`),
  fileList: (code: string) =>
    apiGet<ApiResponse<LanguageFileItem[]>>(`admin/setting/language/file-list/${code}`),
  fileText: (data: { name: string; path: string }) =>
    apiPost<unknown>("admin/setting/language/file-text", data),
  fileTextStore: (data: Record<string, string>) =>
    apiPost("admin/setting/language/file-text/store", data),
};

export const adminMenuSectionApi = {
  list: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/menu-section", { params }),
  create: (formData: FormData) =>
    apiPost("admin/setting/menu-section", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: number | string, formData: FormData) =>
    apiPost(`admin/setting/menu-section/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: number | string) => apiDelete(`admin/setting/menu-section/${id}`),
};

export const adminEmployeeApi = createUserAdminApi("admin/employee");
export const adminAdministratorApi = createUserAdminApi("admin/administrator");

// ─── POS & Notifications ───
export const adminPosApi = {
  createOrder: (data: Record<string, unknown>) => apiPost("admin/pos", data),
  posProduct: (productId: number | string, params?: Record<string, unknown>) =>
    apiGet<ApiResponse<Record<string, unknown>>>(`admin/product/pos-product/${productId}`, { params }),
  listProducts: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/product", {
      params: buildQuery({
        paginate: 1,
        per_page: 50,
        order_column: "id",
        order_type: "asc",
        status: STATUS.ACTIVE,
        ...params,
      }),
    }),
  customers: () =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/users", {
      params: buildQuery({
        paginate: 0,
        order_column: "id",
        order_type: "asc",
        role_id: ROLE_CUSTOMER,
      }),
    }),
};

export const adminPosOrderApi = {
  ...createAdminCrudApi("admin/pos-order"),
  changeStatus: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/pos-order/change-status/${id}`, data),
  changePaymentStatus: (id: number | string, data: Record<string, unknown>) =>
    apiPost(`admin/pos-order/change-payment-status/${id}`, data),
};
export const adminPushNotificationApi = {
  ...createAdminCrudApi("admin/push-notification"),
  create: (formData: FormData) =>
    apiPost("admin/push-notification", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  roles: () =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/setting/role", {
      params: { paginate: 0, order_column: "id", order_type: "asc" },
    }),
  users: (params?: Record<string, unknown>) =>
    apiGet<PaginatedResponse<Record<string, unknown>>>("admin/users", {
      params: {
        paginate: 0,
        order_column: "id",
        order_type: "asc",
        status: STATUS.ACTIVE,
        ...params,
      },
    }),
};

export const adminSubscriberApi = {
  ...createAdminCrudApi("admin/subscriber"),
  sendEmail: (data: { subject: string; message: string }) =>
    apiPost("admin/subscriber/send-email", data),
};
