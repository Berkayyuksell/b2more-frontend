"use client";

import { create } from "zustand";

export interface PosCartTax {
  id: number;
  name: string;
  code?: string;
  tax_rate: number;
  tax_amount: number;
}

export interface PosCartItem {
  name: string;
  product_id: number;
  image: string;
  variation_names: string;
  variation_id: number | null;
  sku: string;
  stock: number;
  taxes: PosCartTax[];
  shipping?: unknown;
  quantity: number;
  discount: number;
  price: number;
  old_price: number;
  total_tax: number;
  subtotal: number;
  total: number;
  total_price: number;
}

interface AddItemPayload {
  name: string;
  product_id: number;
  image: string;
  variation_names?: string;
  variation_id?: number | null;
  sku: string;
  stock: number;
  taxes: Record<string, unknown>[] | PosCartTax[];
  quantity: number;
  discount?: number;
  price: number;
  old_price?: number;
  total_price?: number;
}

function calcTaxes(items: PosCartItem[]): PosCartItem[] {
  return items.map((list) => {
    if (!list.taxes?.length) return { ...list, total_tax: 0 };
    let total_tax = 0;
    const taxes: PosCartTax[] = [];
    for (const tax of list.taxes) {
      const rate = Number(tax.tax_rate || 0);
      if (rate > 0) {
        const taxAmount = (list.price / 100) * rate;
        total_tax += taxAmount;
        taxes.push({
          id: Number(tax.id),
          name: String(tax.name || ""),
          code: tax.code as string | undefined,
          tax_rate: rate,
          tax_amount: taxAmount,
        });
      }
    }
    return { ...list, taxes, total_tax: total_tax * list.quantity };
  });
}

function calcSubtotals(items: PosCartItem[], cartDiscount: number): {
  items: PosCartItem[];
  subtotal: number;
  totalTax: number;
  total: number;
} {
  let subtotal = 0;
  let total = 0;
  let totalTax = 0;
  const updated = items.map((item) => {
    const sub = item.price * item.quantity;
    const lineTotal = sub + item.total_tax - item.discount;
    subtotal += sub;
    total += lineTotal;
    totalTax += item.total_tax;
    return { ...item, subtotal: sub, total: lineTotal, total_price: sub };
  });
  let grandTotal = total;
  if (cartDiscount > 0 && grandTotal > 0) grandTotal -= cartDiscount;
  return { items: updated, subtotal, totalTax, total: grandTotal };
}

interface PosCartState {
  items: PosCartItem[];
  subtotal: number;
  totalTax: number;
  total: number;
  discount: number;
  addItem: (payload: AddItemPayload) => void;
  setQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  setDiscount: (amount: number) => void;
  resetCart: () => void;
}

export const usePosCartStore = create<PosCartState>((set, get) => ({
  items: [],
  subtotal: 0,
  totalTax: 0,
  total: 0,
  discount: 0,

  addItem: (payload) => {
    const items = [...get().items];
    const variationId = payload.variation_id ?? 0;
    const existingIdx = items.findIndex(
      (i) => i.product_id === payload.product_id && (i.variation_id || 0) === variationId
    );

    if (existingIdx >= 0) {
      const nextQty = items[existingIdx].quantity + payload.quantity;
      if (nextQty > items[existingIdx].stock) throw new Error("stockOut");
      items[existingIdx] = { ...items[existingIdx], quantity: nextQty };
    } else {
      items.push({
        name: payload.name,
        product_id: payload.product_id,
        image: payload.image,
        variation_names: payload.variation_names || "",
        variation_id: payload.variation_id ?? null,
        sku: payload.sku,
        stock: payload.stock,
        taxes: (payload.taxes || []) as PosCartTax[],
        quantity: payload.quantity,
        discount: payload.discount || 0,
        price: payload.price,
        old_price: payload.old_price || payload.price,
        total_tax: 0,
        subtotal: 0,
        total: 0,
        total_price: payload.total_price || payload.price * payload.quantity,
      });
    }

    const taxed = calcTaxes(items);
    const { items: finalItems, subtotal, totalTax, total } = calcSubtotals(taxed, get().discount);
    set({ items: finalItems, subtotal, totalTax, total });
  },

  setQuantity: (index, quantity) => {
    const qty = Math.max(1, Math.min(quantity, get().items[index]?.stock || 1));
    const items = get().items.map((item, i) =>
      i === index ? { ...item, quantity: qty, total_price: item.price * qty } : item
    );
    const taxed = calcTaxes(items);
    const { items: finalItems, subtotal, totalTax, total } = calcSubtotals(taxed, 0);
    set({ items: finalItems, subtotal, totalTax, total, discount: 0 });
  },

  removeItem: (index) => {
    const items = get().items.filter((_, i) => i !== index);
    const taxed = calcTaxes(items);
    const { items: finalItems, subtotal, totalTax, total } = calcSubtotals(taxed, 0);
    set({ items: finalItems, subtotal, totalTax, total, discount: 0 });
  },

  setDiscount: (amount) => {
    const { items, subtotal, totalTax } = get();
    const taxed = calcTaxes(items);
    const { items: finalItems, total } = calcSubtotals(taxed, amount);
    set({ items: finalItems, subtotal, totalTax, total, discount: amount });
  },

  resetCart: () => set({ items: [], subtotal: 0, totalTax: 0, total: 0, discount: 0 }),
}));

export function getPosDisplayTotal(state: Pick<PosCartState, "subtotal" | "totalTax" | "discount">) {
  return state.subtotal + state.totalTax - state.discount;
}
