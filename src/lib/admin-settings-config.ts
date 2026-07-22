import { ACTIVITY, ASK, STATUS, TAX_TYPE } from "@/lib/admin-enums";

export type SettingsFieldType = "text" | "number" | "textarea" | "password" | "status" | "activity" | "ask" | "select" | "tax_type";

export interface SettingsField {
  key: string;
  label: string;
  type?: SettingsFieldType;
  required?: boolean;
  options?: { value: string | number; label: string }[];
  loadOptions?: "pages" | "currencies";
}

export interface SettingsKeyValueModule {
  type: "key-value";
  title: string;
  endpoint: string;
  method?: "put" | "post";
  fields: SettingsField[];
}

export interface SettingsCrudModule {
  type: "crud";
  title: string;
  apiPath: string;
  updateMethod?: "put" | "post";
  updatePath?: (id: number | string) => string;
  columns: { key: string; label: string; type?: "status" }[];
  formFields: SettingsField[];
  defaults: Record<string, unknown>;
  addLabel?: string;
}

export interface SettingsCustomModule {
  type: "custom";
  title: string;
  component:
    | "gateway-sms"
    | "gateway-payment"
    | "notification-alert"
    | "location-setup"
    | "analytics"
    | "product-categories"
    | "outlets"
    | "sliders";
}

export type SettingsModule = SettingsKeyValueModule | SettingsCrudModule | SettingsCustomModule;

export const SETTINGS_MODULES: Record<string, SettingsModule> = {
  "social-media": {
    type: "key-value",
    title: "Sosyal Medya",
    endpoint: "admin/setting/social-media",
    fields: [
      { key: "social_media_facebook", label: "Facebook" },
      { key: "social_media_youtube", label: "YouTube" },
      { key: "social_media_instagram", label: "Instagram" },
      { key: "social_media_twitter", label: "Twitter / X" },
    ],
  },
  cookies: {
    type: "key-value",
    title: "Çerez Ayarları",
    endpoint: "admin/setting/cookies",
    fields: [
      { key: "cookies_details_page_id", label: "Detay Sayfası", type: "select", required: true, loadOptions: "pages" },
      { key: "cookies_summary", label: "Özet Metin", type: "textarea", required: true },
    ],
  },
  "notification-alert": {
    type: "custom",
    title: "Bildirim Uyarıları",
    component: "notification-alert",
  },
  "location-setup": {
    type: "custom",
    title: "Konum Ayarları",
    component: "location-setup",
  },
  analytics: {
    type: "custom",
    title: "Analitik",
    component: "analytics",
  },
  "sms-gateway": {
    type: "custom",
    title: "SMS Entegrasyonları",
    component: "gateway-sms",
  },
  "payment-gateway": {
    type: "custom",
    title: "Ödeme Entegrasyonları",
    component: "gateway-payment",
  },
  units: {
    type: "crud",
    title: "Birimler",
    apiPath: "admin/setting/unit",
    columns: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "code", label: "Kod", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", code: "", status: STATUS.ACTIVE },
    addLabel: "Birim Ekle",
  },
  taxes: {
    type: "crud",
    title: "Vergiler",
    apiPath: "admin/setting/tax",
    columns: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
      { key: "tax_rate", label: "Oran" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "code", label: "Kod", required: true },
      { key: "tax_rate", label: "Vergi Oranı", required: true },
      { key: "type", label: "Tip", type: "tax_type", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", code: "", tax_rate: "", type: 5, status: STATUS.ACTIVE },
    addLabel: "Vergi Ekle",
  },
  "return-reasons": {
    type: "crud",
    title: "İade Nedenleri",
    apiPath: "admin/setting/return-reason",
    columns: [
      { key: "title", label: "Başlık" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "title", label: "Başlık", required: true },
      { key: "details", label: "Detay", type: "textarea" },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { title: "", details: "", status: STATUS.ACTIVE },
    addLabel: "İade Nedeni Ekle",
  },
  currencies: {
    type: "crud",
    title: "Para Birimleri",
    apiPath: "admin/setting/currency",
    columns: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
      { key: "symbol", label: "Sembol" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "code", label: "Kod", required: true },
      { key: "symbol", label: "Sembol", required: true },
      { key: "exchange_rate", label: "Kur", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", code: "", symbol: "", exchange_rate: "1", status: STATUS.ACTIVE },
    addLabel: "Para Birimi Ekle",
  },
  "price-lists": {
    type: "crud",
    title: "Fiyat Listeleri",
    apiPath: "admin/setting/price-lists",
    columns: [
      { key: "name", label: "Ad" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", status: STATUS.ACTIVE },
    addLabel: "Fiyat Listesi Ekle",
  },
  pages: {
    type: "crud",
    title: "Sayfalar",
    apiPath: "admin/setting/page",
    updateMethod: "post",
    columns: [
      { key: "title", label: "Başlık" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "title", label: "Başlık", required: true },
      { key: "description", label: "İçerik", type: "textarea", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { title: "", description: "", status: STATUS.ACTIVE },
    addLabel: "Sayfa Ekle",
  },
  suppliers: {
    type: "crud",
    title: "Tedarikçiler",
    apiPath: "admin/setting/supplier",
    updateMethod: "post",
    columns: [
      { key: "name", label: "Ad" },
      { key: "email", label: "E-posta" },
      { key: "phone", label: "Telefon" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "email", label: "E-posta" },
      { key: "phone", label: "Telefon" },
      { key: "company", label: "Şirket" },
      { key: "address", label: "Adres", type: "textarea" },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", email: "", phone: "", company: "", address: "", status: STATUS.ACTIVE },
    addLabel: "Tedarikçi Ekle",
  },
  outlets: {
    type: "custom",
    title: "Outlets",
    component: "outlets",
  },
  benefits: {
    type: "crud",
    title: "Ayrıcalıklar",
    apiPath: "admin/setting/benefit",
    updateMethod: "post",
    columns: [
      { key: "title", label: "Başlık" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "title", label: "Başlık", required: true },
      { key: "description", label: "Açıklama", type: "textarea" },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { title: "", description: "", status: STATUS.ACTIVE },
    addLabel: "Ayrıcalık Ekle",
  },
  "product-brands": {
    type: "crud",
    title: "Ürün Markaları",
    apiPath: "admin/setting/product-brand",
    updateMethod: "post",
    columns: [
      { key: "name", label: "Ad" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", status: STATUS.ACTIVE },
    addLabel: "Marka Ekle",
  },
  sliders: {
    type: "custom",
    title: "Sliderlar",
    component: "sliders",
  },
  "product-categories": {
    type: "custom",
    title: "Ürün Kategorileri",
    component: "product-categories",
  },
};

export const TAX_TYPE_OPTIONS = Object.entries(TAX_TYPE).map(([k, v]) => ({
  value: Number(k),
  label: v,
}));

export const STATUS_OPTIONS = [
  { value: STATUS.ACTIVE, label: "Aktif" },
  { value: STATUS.INACTIVE, label: "Pasif" },
];

export const ACTIVITY_OPTIONS = [
  { value: ACTIVITY.ENABLE, label: "Evet / Aktif" },
  { value: ACTIVITY.DISABLE, label: "Hayır / Pasif" },
];

export const ASK_OPTIONS = [
  { value: ASK.YES, label: "Evet" },
  { value: ASK.NO, label: "Hayır" },
];
