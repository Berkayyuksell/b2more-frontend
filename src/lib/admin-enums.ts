export const STATUS = { ACTIVE: 5, INACTIVE: 10 } as const;
export const DISPLAY_MODE = { LTR: 5, RTL: 10 } as const;
export const ASK = { YES: 5, NO: 10 } as const;
export const ACTIVITY = { ENABLE: 5, DISABLE: 10 } as const;

export const ORDER_STATUS: Record<number, string> = {
  5: "Beklemede",
  10: "Onaylandı",
  15: "Yolda",
  20: "Teslim Edildi",
  25: "İptal Edildi",
  30: "Reddedildi",
};

export const PAYMENT_STATUS: Record<number, string> = {
  5: "Ödendi",
  10: "Ödenmedi",
};

export const ORDER_TYPE: Record<number, string> = {
  5: "Teslimat",
  10: "Mağazadan Teslim",
};

export const PURCHASE_STATUS: Record<number, string> = {
  5: "Beklemede",
  10: "Sipariş Edildi",
  15: "Alındı",
};

export const RETURN_STATUS: Record<number, string> = {
  5: "Beklemede",
  10: "Kabul",
  15: "Reddedildi",
};

export const PROMOTION_TYPE: Record<number, string> = {
  5: "Küçük",
  10: "Büyük",
};

export const TAX_TYPE: Record<number, string> = {
  5: "Sabit",
  10: "Yüzde",
};

export const POS_PAYMENT_METHOD: Record<number, string> = {
  5: "Nakit",
  10: "Kart",
  15: "Mobil Bankacılık",
  20: "Diğer",
};

export const POS_ORDER_STATUS: Record<number, string> = {
  5: "Onaylandı",
  10: "Teslim Edildi",
};

export const ORDER_TYPE_POS = 15;
export const SOURCE_POS = 15;
export const PAYMENT_TYPE_COD = 1;
export const ROLE_CUSTOMER = 2;
export const DISCOUNT_FIXED = 5;
export const DISCOUNT_PERCENTAGE = 10;

export function statusLabel(status: number): string {
  return status === STATUS.ACTIVE ? "Aktif" : "Pasif";
}

export function askLabel(val: number): string {
  return val === ASK.YES ? "Evet" : "Hayır";
}

export function buildQuery(params: Record<string, unknown>): Record<string, unknown> {
  const q: Record<string, unknown> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== "" && v !== null && v !== undefined) q[k] = v;
  });
  return q;
}
