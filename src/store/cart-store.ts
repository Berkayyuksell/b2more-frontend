"use client";

import { create } from "zustand";
import type {
  CartItem,
  Coupon,
  Address,
  PaymentGateway,
  SiteSetting,
  OrderArea,
  Outlet,
} from "@/types";
import { ORDER_TYPE } from "@/lib/constants";
import { normalizeCartItems } from "@/lib/cart-calculations";

interface CartState {
  items: CartItem[];
  subtotal: number;
  total: number;
  totalTax: number;
  shippingCharge: number;
  discount: number;
  coupon: Coupon | null;
  orderType: number | null;
  shippingAddress: Partial<Address>;
  billingAddress: Partial<Address>;
  outletAddress: Partial<Outlet>;
  paymentMethod: Partial<PaymentGateway>;
  setItems: (items: CartItem[]) => void;
  setCoupon: (coupon: Coupon | null) => void;
  setOrderType: (type: number) => void;
  setShippingAddress: (address: Partial<Address>) => void;
  setBillingAddress: (address: Partial<Address>) => void;
  setOutletAddress: (outlet: Partial<Outlet>) => void;
  setPaymentMethod: (method: Partial<PaymentGateway>) => void;
  recalculate: (setting?: SiteSetting, areas?: OrderArea[]) => void;
  reset: () => void;
}

const initialState = {
  items: [] as CartItem[],
  subtotal: 0,
  total: 0,
  totalTax: 0,
  shippingCharge: 0,
  discount: 0,
  coupon: null as Coupon | null,
  orderType: ORDER_TYPE.DELIVERY as number | null,
  shippingAddress: {} as Partial<Address>,
  billingAddress: {} as Partial<Address>,
  outletAddress: {} as Partial<Outlet>,
  paymentMethod: {} as Partial<PaymentGateway>,
};

function calcTotals(
  items: CartItem[],
  shippingCharge: number,
  coupon: Coupon | null
) {
  let subtotal = 0;
  let total = 0;
  let totalTax = 0;
  items.forEach((item) => {
    subtotal += item.subtotal;
    total += item.total;
    totalTax += item.total_tax;
  });
  let finalTotal = total + shippingCharge;
  if (coupon?.convert_discount) {
    finalTotal -= coupon.convert_discount;
  }
  return { subtotal, total: finalTotal, totalTax, discount: coupon?.convert_discount || 0 };
}

export const useCartStore = create<CartState>()((set, get) => ({
  ...initialState,
  setItems: (items) => {
    const normalized = normalizeCartItems(items);
    const { shippingCharge, coupon } = get();
    const totals = calcTotals(normalized, shippingCharge, coupon);
    set({ items: normalized, ...totals });
  },
  setCoupon: (coupon) => {
    const { items, shippingCharge } = get();
    const totals = calcTotals(items, shippingCharge, coupon);
    set({ coupon, ...totals });
  },
  setOrderType: (orderType) => set({ orderType }),
  setShippingAddress: (shippingAddress) => set({ shippingAddress }),
  setBillingAddress: (billingAddress) => set({ billingAddress }),
  setOutletAddress: (outletAddress) => set({ outletAddress }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  recalculate: (setting, areas) => {
    const { items, coupon, orderType, shippingAddress } = get();
    const normalized = normalizeCartItems(items);
    let shippingCharge = 0;

    if (orderType === ORDER_TYPE.DELIVERY && setting) {
      if (setting.shipping_setup_method === 5) {
        shippingCharge = parseFloat(String(setting.shipping_setup_flat_rate_wise_cost || 0));
      } else if (setting.shipping_setup_method === 10) {
        normalized.forEach((item) => {
          if (item.shipping?.shipping_type === 5) {
            const cost = parseFloat(String(item.shipping.shipping_cost || 0));
            shippingCharge += item.shipping.is_product_quantity_multiply === 5
              ? cost * item.quantity
              : cost;
          }
        });
      } else if (setting.shipping_setup_method === 15 && areas?.length) {
        const match = areas.find(
          (a) =>
            a.country === shippingAddress.country &&
            a.state === shippingAddress.state &&
            a.city === shippingAddress.city
        );
        shippingCharge = match
          ? parseFloat(String(match.shipping_cost))
          : parseFloat(String(setting.shipping_setup_area_wise_default_cost || 0));
      }
    }

    const totals = calcTotals(normalized, shippingCharge, coupon);
    set({ items: normalized, shippingCharge, ...totals });
  },
  reset: () => set(initialState),
}));
