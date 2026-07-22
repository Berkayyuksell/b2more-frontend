import {
  adminPurchaseApi,
  adminStockApi,
  adminDamageApi,
  adminReturnOrderApi,
  adminReturnAndRefundApi,
  adminTransactionApi,
  adminPromotionApi,
  adminProductSectionApi,
  adminCouponApi,
  adminEmployeeApi,
  adminAdministratorApi,
  adminPosOrderApi,
  adminPushNotificationApi,
  adminSubscriberApi,
} from "@/lib/admin-api";

export type ColumnType =
  | "text"
  | "status"
  | "payment_status"
  | "order_status"
  | "purchase_status"
  | "return_status"
  | "promotion_type"
  | "tax_type";

export interface AdminColumn {
  key: string;
  label: string;
  type?: ColumnType;
}

export interface AdminFilter {
  key: string;
  label: string;
  type?: "text" | "select";
  options?: { value: string; label: string }[];
}

export interface AdminModuleConfig {
  title: string;
  api: {
    list: (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Record<string, unknown>>>;
    show?: (id: number | string) => Promise<import("@/types").ApiResponse<Record<string, unknown>>>;
    delete?: (id: number | string) => Promise<unknown>;
    export?: (params?: Record<string, unknown>) => Promise<{ data: Blob }>;
  };
  routeBase: string;
  exportFilename: string;
  showPermission?: string;
  deletePermission?: string;
  columns: AdminColumn[];
  filters?: AdminFilter[];
  defaultParams?: Record<string, unknown>;
  hasShow?: boolean;
  hasDelete?: boolean;
  hasExport?: boolean;
}

export const ADMIN_MODULES: Record<string, AdminModuleConfig> = {
  purchase: {
    title: "Satın Alma",
    api: adminPurchaseApi,
    routeBase: "/admin/purchase",
    exportFilename: "purchases.xlsx",
    showPermission: "purchase_show",
    deletePermission: "purchase_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "supplier.name", label: "Tedarikçi" },
      { key: "converted_date", label: "Tarih" },
      { key: "reference_no", label: "Referans No" },
      { key: "status", label: "Durum", type: "purchase_status" },
      { key: "total_flat_price", label: "Toplam" },
      { key: "payment_status", label: "Ödeme", type: "payment_status" },
    ],
    filters: [
      { key: "reference_no", label: "Referans No" },
      { key: "note", label: "Not" },
    ],
  },
  stock: {
    title: "Stok",
    api: adminStockApi,
    routeBase: "/admin/stock",
    exportFilename: "stock.xlsx",
    hasExport: true,
    columns: [
      { key: "product_name", label: "Ürün" },
      { key: "stock", label: "Miktar" },
      { key: "status", label: "Durum", type: "status" },
    ],
    filters: [
      { key: "product_name", label: "Ürün Adı" },
      {
        key: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "5", label: "Aktif" },
          { value: "10", label: "Pasif" },
        ],
      },
    ],
  },
  damages: {
    title: "Hasar / Fire",
    api: adminDamageApi,
    routeBase: "/admin/damages",
    exportFilename: "damages.xlsx",
    showPermission: "damage_show",
    deletePermission: "damage_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "converted_date", label: "Tarih" },
      { key: "reference_no", label: "Referans No" },
      { key: "total_flat_price", label: "Toplam" },
      { key: "note", label: "Not" },
    ],
    filters: [
      { key: "reference_no", label: "Referans No" },
      { key: "note", label: "Not" },
    ],
  },
  "return-orders": {
    title: "İade Siparişleri",
    api: adminReturnOrderApi,
    routeBase: "/admin/return-orders",
    exportFilename: "return-orders.xlsx",
    showPermission: "return_order_show",
    deletePermission: "return_order_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "user.name", label: "Müşteri" },
      { key: "converted_date", label: "Tarih" },
      { key: "reference_no", label: "Referans No" },
      { key: "total_float_price", label: "Toplam" },
      { key: "reason", label: "Sebep" },
    ],
    filters: [
      { key: "reference_no", label: "Referans No" },
      { key: "reason", label: "Sebep" },
    ],
  },
  "return-and-refunds": {
    title: "İade ve Geri Ödemeler",
    api: adminReturnAndRefundApi,
    routeBase: "/admin/return-and-refunds",
    exportFilename: "return-and-refunds.xlsx",
    showPermission: "return-and-refunds",
    hasShow: true,
    hasExport: true,
    columns: [
      { key: "order_serial_no", label: "Sipariş No" },
      { key: "user_name", label: "Müşteri" },
      { key: "return_total_price", label: "Tutar" },
      { key: "date", label: "Tarih" },
      { key: "status", label: "Durum", type: "return_status" },
    ],
    filters: [
      { key: "order_serial_no", label: "Sipariş No" },
      {
        key: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "5", label: "Beklemede" },
          { value: "10", label: "Kabul" },
          { value: "15", label: "Reddedildi" },
        ],
      },
    ],
  },
  transactions: {
    title: "İşlemler",
    api: adminTransactionApi,
    routeBase: "/admin/transactions",
    exportFilename: "transactions.xlsx",
    hasExport: true,
    columns: [
      { key: "transaction_no", label: "İşlem No" },
      { key: "date", label: "Tarih" },
      { key: "payment_method", label: "Ödeme Yöntemi" },
      { key: "order_serial_no", label: "Sipariş No" },
      { key: "amount", label: "Tutar" },
    ],
    filters: [
      { key: "transaction_no", label: "İşlem No" },
      { key: "order_serial_no", label: "Sipariş No" },
    ],
  },
  promotions: {
    title: "Kampanyalar",
    api: adminPromotionApi,
    routeBase: "/admin/promotions",
    exportFilename: "promotions.xlsx",
    showPermission: "promotions_show",
    deletePermission: "promotions_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "name", label: "Ad" },
      { key: "type", label: "Tip", type: "promotion_type" },
      { key: "status", label: "Durum", type: "status" },
      { key: "order", label: "Sıra" },
    ],
    filters: [
      { key: "name", label: "Ad" },
      {
        key: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "5", label: "Aktif" },
          { value: "10", label: "Pasif" },
        ],
      },
    ],
  },
  "product-sections": {
    title: "Ürün Bölümleri",
    api: adminProductSectionApi,
    routeBase: "/admin/product-sections",
    exportFilename: "product-sections.xlsx",
    showPermission: "product-sections_show",
    deletePermission: "product-sections_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "name", label: "Ad" },
      { key: "status", label: "Durum", type: "status" },
    ],
    filters: [
      { key: "name", label: "Ad" },
      {
        key: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "5", label: "Aktif" },
          { value: "10", label: "Pasif" },
        ],
      },
    ],
  },
  coupons: {
    title: "Kuponlar",
    api: adminCouponApi,
    routeBase: "/admin/coupons",
    exportFilename: "coupons.xlsx",
    showPermission: "coupons_show",
    deletePermission: "coupons_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
      { key: "flat_discount", label: "İndirim" },
      { key: "discount_type", label: "İndirim Tipi", type: "tax_type" },
      { key: "start_date", label: "Başlangıç" },
      { key: "end_date", label: "Bitiş" },
    ],
    filters: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
    ],
  },
  employees: {
    title: "Çalışanlar",
    api: adminEmployeeApi,
    routeBase: "/admin/employees",
    exportFilename: "employees.xlsx",
    showPermission: "employees_show",
    deletePermission: "employees_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "name", label: "Ad" },
      { key: "email", label: "E-posta" },
      { key: "phone", label: "Telefon" },
      { key: "role", label: "Rol" },
      { key: "status", label: "Durum", type: "status" },
    ],
    filters: [
      { key: "name", label: "Ad" },
      { key: "email", label: "E-posta" },
      { key: "phone", label: "Telefon" },
    ],
  },
  administrators: {
    title: "Yöneticiler",
    api: adminAdministratorApi,
    routeBase: "/admin/administrators",
    exportFilename: "administrators.xlsx",
    showPermission: "administrators_show",
    deletePermission: "administrators_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "name", label: "Ad" },
      { key: "email", label: "E-posta" },
      { key: "phone", label: "Telefon" },
      { key: "status", label: "Durum", type: "status" },
    ],
    filters: [
      { key: "name", label: "Ad" },
      { key: "email", label: "E-posta" },
    ],
  },
  "pos-orders": {
    title: "POS Siparişleri",
    api: adminPosOrderApi,
    routeBase: "/admin/pos-orders",
    exportFilename: "pos-orders.xlsx",
    showPermission: "pos-orders",
    hasShow: true,
    hasExport: true,
    columns: [
      { key: "order_serial_no", label: "Sipariş No" },
      { key: "user.name", label: "Müşteri" },
      { key: "order_datetime", label: "Tarih" },
      { key: "total_amount_price", label: "Tutar" },
      { key: "status", label: "Durum", type: "order_status" },
      { key: "payment_status", label: "Ödeme", type: "payment_status" },
    ],
    filters: [{ key: "order_serial_no", label: "Sipariş No" }],
  },
  "push-notifications": {
    title: "Push Bildirimleri",
    api: adminPushNotificationApi,
    routeBase: "/admin/push-notifications",
    exportFilename: "push-notifications.xlsx",
    showPermission: "push-notifications_show",
    deletePermission: "push-notifications_delete",
    hasShow: true,
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "title", label: "Başlık" },
      { key: "role", label: "Rol" },
      { key: "customer", label: "Kullanıcı" },
    ],
    filters: [{ key: "title", label: "Başlık" }],
  },
  subscribers: {
    title: "Aboneler",
    api: adminSubscriberApi,
    routeBase: "/admin/subscribers",
    exportFilename: "subscribers.xlsx",
    deletePermission: "subscribers",
    hasDelete: true,
    hasExport: true,
    columns: [
      { key: "email", label: "E-posta" },
      { key: "date_time", label: "Tarih" },
    ],
    filters: [{ key: "email", label: "E-posta" }],
  },
};

export function getAdminModule(key: string): AdminModuleConfig {
  const mod = ADMIN_MODULES[key];
  if (!mod) throw new Error(`Unknown admin module: ${key}`);
  return mod;
}
