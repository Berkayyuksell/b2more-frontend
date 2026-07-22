"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { CachedImage } from "@/components/ui/cached-image";
import { Info, Minus, Plus, Trash2 } from "lucide-react";
import { checkoutApi } from "@/lib/services";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { useAuthStore } from "@/store/auth-store";
import { useCart } from "@/hooks/use-cart";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderSummary } from "@/components/checkout/order-summary";
import { CouponPanel } from "@/components/checkout/coupon-panel";
import { Button } from "@/components/ui/button";
import { currencyFormat } from "@/lib/currency";
import { resolveUserCurrency } from "@/lib/user-currency";
import {
  getCartProgress,
  getLimitedProductsQuantity,
  isCheckoutAvailable,
} from "@/lib/cart-calculations";
import { CartListSkeleton } from "@/components/checkout/cart-list-skeleton";

export default function CartListPage() {
  const items = useCartStore((s) => s.items);
  const setting = useSettingsStore((s) => s.setting);
  const user = useAuthStore((s) => s.user);
  const recalculate = useCartStore((s) => s.recalculate);
  const { initCart, updateQuantity, removeItem } = useCart();

  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState<Record<number, boolean>>({});
  const [loadingRemove, setLoadingRemove] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setLoading(true);
    initCart()
      .then(() =>
        checkoutApi.orderAreas().then((res) => {
          recalculate(setting || undefined, res.data || []);
        }),
      )
      .finally(() => setLoading(false));
  }, [initCart, recalculate, setting]);

  const userCurrency = resolveUserCurrency(null, user, setting);
  const symbol = userCurrency.symbol;
  const decimals = setting?.site_digit_after_decimal_point ?? 2;
  const position = userCurrency.position;
  const fmt = useCallback(
    (n: number) => currencyFormat(n, decimals, symbol, position),
    [decimals, symbol, position],
  );

  const checkoutReady = isCheckoutAvailable(items, user);
  const cartProgress = getCartProgress(items, user?.customer_limit_money || 0);
  const limitedQty = getLimitedProductsQuantity(items);

  const handleQuantity = async (index: number, status: "increment" | "decrement") => {
    setLoadingItems((prev) => ({ ...prev, [index]: true }));
    try {
      await updateQuantity(index, status);
    } finally {
      setLoadingItems((prev) => ({ ...prev, [index]: false }));
    }
  };

  const handleRemove = async (index: number) => {
    setLoadingRemove((prev) => ({ ...prev, [index]: true }));
    try {
      await removeItem(index);
    } finally {
      setLoadingRemove((prev) => ({ ...prev, [index]: false }));
    }
  };

  if (loading) {
    return (
      <section className="container py-8">
        <CheckoutSteps />
        <CartListSkeleton />
      </section>
    );
  }

  return (
    <section className="container py-8">
      <CheckoutSteps />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {user && (user.customer_limit_money > 0 || user.customer_limit_piece > 0) && (
            <div className="mb-4 space-y-4">
              {user.customer_limit_money > 0 && (
                <div className="p-4 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center justify-between mb-2 text-sm">
                    <span>Minimum Sipariş Tutarı: {fmt(user.customer_limit_money)}</span>
                    <span>{cartProgress}%</span>
                  </div>
                  <div className="w-full bg-surface rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all ${
                        cartProgress >= 100 ? "bg-success" : "bg-danger"
                      }`}
                      style={{ width: `${cartProgress}%` }}
                    />
                  </div>
                </div>
              )}
              {user.customer_limit_piece > 0 && (
                <div className="p-3 rounded-md bg-blue-50 flex items-center gap-2 text-sm text-blue-700">
                  <Info className="h-4 w-4 flex-shrink-0" />
                  <span>
                    Minimum Sipariş Adedi: {limitedQty} / {user.customer_limit_piece}
                  </span>
                </div>
              )}
            </div>
          )}

          {items.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border border-border">
              <p className="text-muted mb-4">Sepetiniz boş</p>
              <Link href="/product">
                <Button>Alışverişe Başla</Button>
              </Link>
            </div>
          ) : (
            <ul className="p-4 rounded-2xl border border-border shadow-sm space-y-0">
              {items.map((item, index) => (
                <li
                  key={`${item.product_id}-${item.variation_id}`}
                  className="flex items-start gap-3 pb-4 mb-4 border-b border-border last:mb-0 last:pb-0 last:border-none"
                >
                  <CachedImage
                    path={item.image}
                    alt={item.name}
                    width={112}
                    height={112}
                    sizes="112px"
                    className="w-28 h-28 flex-shrink-0 rounded-lg object-cover"
                  />
                  <div className="relative flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold truncate">{item.name}</h4>
                      {item.limit_status && (
                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs whitespace-nowrap">
                          <Info className="h-3 w-3 mr-1" />
                          Minimum Sipariş Limitine Dahil
                        </span>
                      )}
                    </div>

                    {item.variation_id > 0 && item.variation_names && (
                      <p className="text-xs text-muted mb-2 capitalize">{item.variation_names}</p>
                    )}

                    <div className="flex flex-wrap gap-3 mb-3">
                      <span className="font-semibold">{fmt(item.price)}</span>
                      {item.discount > 0 && item.old_price > 0 && (
                        <del className="font-semibold text-danger">{fmt(item.old_price)}</del>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="relative flex items-center gap-1 w-24 p-1 rounded-full bg-surface">
                        {loadingItems[index] && (
                          <div className="absolute inset-0 flex items-center justify-center bg-surface/80 rounded-full z-10">
                            <div className="w-4 h-4 border-2 border-t-transparent border-primary rounded-full animate-spin" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleQuantity(index, "decrement")}
                          disabled={item.quantity === 1 || loadingItems[index]}
                          className="h-7 w-7 flex items-center justify-center disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleQuantity(index, "increment")}
                          disabled={item.quantity >= item.stock || loadingItems[index]}
                          className="h-7 w-7 flex items-center justify-center disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(index)}
                        disabled={loadingRemove[index]}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger/10 text-danger hover:bg-danger hover:text-white transition-colors disabled:opacity-50"
                      >
                        {loadingRemove[index] ? (
                          <div className="w-4 h-4 border-2 border-t-transparent border-danger rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="text-xs font-medium hidden sm:inline">Kaldır</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-right font-bold whitespace-nowrap pt-1">
                    {fmt(item.total)}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <div className="text-right mt-6 max-lg:hidden">
              {checkoutReady ? (
                <Link href="/checkout/checkout">
                  <Button size="lg">Ödemeye Geç</Button>
                </Link>
              ) : (
                <Button size="lg" disabled>
                  Ödemeye Geç
                </Button>
              )}
            </div>
          )}
        </div>

        <div>
          <CouponPanel />
          <OrderSummary />

          {items.length > 0 && (
            <div className="lg:hidden mt-4">
              {checkoutReady ? (
                <Link href="/checkout/checkout" className="block">
                  <Button className="w-full" size="lg">
                    Ödemeye Geç
                  </Button>
                </Link>
              ) : (
                <Button className="w-full" size="lg" disabled>
                  Ödemeye Geç
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
