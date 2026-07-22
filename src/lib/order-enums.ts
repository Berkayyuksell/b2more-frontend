export const ORDER_STATUS = {
  PENDING: 1,
  CONFIRMED: 5,
  ON_THE_WAY: 7,
  DELIVERED: 10,
  CANCELED: 15,
  REJECTED: 20,
} as const;

export const PAYMENT_STATUS = {
  PAID: 5,
  UNPAID: 10,
} as const;

export const ORDER_STATUS_LABELS: Record<number, string> = {
  [ORDER_STATUS.PENDING]: "Beklemede",
  [ORDER_STATUS.CONFIRMED]: "Onaylandı",
  [ORDER_STATUS.ON_THE_WAY]: "Yolda",
  [ORDER_STATUS.DELIVERED]: "Teslim Edildi",
  [ORDER_STATUS.CANCELED]: "İptal Edildi",
  [ORDER_STATUS.REJECTED]: "Reddedildi",
};

export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  [PAYMENT_STATUS.PAID]: "Ödendi",
  [PAYMENT_STATUS.UNPAID]: "Ödenmedi",
};

export const ADDRESS_TYPE = {
  SHIPPING: 5,
  BILLING: 10,
} as const;

export function orderStatusClass(status: number): string {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return "bg-amber-100 text-amber-500";
    case ORDER_STATUS.CONFIRMED:
      return "bg-indigo-100 text-indigo-500";
    case ORDER_STATUS.ON_THE_WAY:
      return "bg-cyan-100 text-cyan-500";
    case ORDER_STATUS.DELIVERED:
      return "bg-green-100 text-green-500";
    case ORDER_STATUS.CANCELED:
    case ORDER_STATUS.REJECTED:
      return "bg-red-100 text-red-500";
    default:
      return "bg-red-100 text-red-500";
  }
}

export function paymentStatusClass(status: number): string {
  return status === PAYMENT_STATUS.PAID
    ? "text-[#2AC769] bg-[#E2FFEE]"
    : "text-[#FB4E4E] bg-[#FFE8E8]";
}
