"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { cartApi } from "@/lib/services";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { getApiErrorMessage } from "@/lib/api";
import type { AddToCartPayload } from "@/lib/cart-utils";
import type { CartItem } from "@/types";

export function useCart() {
  const { setItems, recalculate, items } = useCartStore();
  const setting = useSettingsStore((s) => s.setting);

  const syncCart = useCallback(
    (data: CartItem[]) => {
      setItems(data);
      recalculate(setting || undefined);
    },
    [setItems, recalculate, setting]
  );

  const initCart = useCallback(async () => {
    try {
      const res = await cartApi.list();
      if (Array.isArray(res.data)) syncCart(res.data);
    } catch {
      setItems([]);
    }
  }, [syncCart, setItems]);

  const addToCart = useCallback(
    async (payload: AddToCartPayload | Record<string, unknown>) => {
      try {
        const res = await cartApi.add({ ...payload });
        if (res.show_message) {
          if (res.status) toast.success(res.message);
          else toast.error(res.message);
        }
        if (Array.isArray(res.data)) syncCart(res.data);
        return res;
      } catch (err) {
        toast.error(getApiErrorMessage(err));
        throw err;
      }
    },
    [syncCart]
  );

  const updateQuantity = useCallback(
    async (index: number, status: "increment" | "decrement" | number) => {
      const item = items[index];
      if (!item) return;
      const newQty =
        status === "increment"
          ? item.quantity + 1
          : status === "decrement"
            ? Math.max(1, item.quantity - 1)
            : status;
      try {
        const res = await cartApi.quantity({
          id: item.id,
          product_id: item.product_id,
          variation_id: item.variation_id,
          quantity: newQty,
          price: item.price,
        });
        if (res.show_message) {
          if (res.status) toast.success(res.message);
          else toast.error(res.message);
        }
        if (Array.isArray(res.data)) syncCart(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      }
    },
    [items, syncCart]
  );

  const removeItem = useCallback(
    async (index: number) => {
      const item = items[index];
      if (!item) return;
      try {
        const res = await cartApi.remove(item.product_id, item.variation_id);
        if (res.show_message) {
          if (res.status) toast.success(res.message);
          else toast.error(res.message);
        }
        if (Array.isArray(res.data)) syncCart(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      }
    },
    [items, syncCart]
  );

  return { initCart, addToCart, updateQuantity, removeItem, syncCart };
}
