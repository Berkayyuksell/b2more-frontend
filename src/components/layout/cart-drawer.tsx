"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { CachedImage } from "@/components/ui/cached-image";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { useCart } from "@/hooks/use-cart";
import { useAuthStore } from "@/store/auth-store";
import { currencyFormat } from "@/lib/currency";
import { resolveUserCurrency } from "@/lib/user-currency";
import { Button } from "@/components/ui/button";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.total);
  const setting = useSettingsStore((s) => s.setting);
  const user = useAuthStore((s) => s.user);
  const { updateQuantity, removeItem } = useCart();

  if (!open) return null;

  const userCurrency = resolveUserCurrency(null, user, setting);
  const symbol = userCurrency.symbol;
  const decimals = setting?.site_digit_after_decimal_point ?? 2;
  const position = userCurrency.position;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Sepet ({items.length})
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-accent rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted">
              <ShoppingBag className="h-12 w-12 mb-3 opacity-30" />
              <p>Sepetiniz boş</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={`${item.product_id}-${item.variation_id}`} className="flex gap-3 border-b border-border pb-4">
                  <CachedImage
                    path={item.image}
                    alt={item.name}
                    width={72}
                    height={72}
                    sizes="72px"
                    className="h-[72px] w-[72px] rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    {item.variation_names && (
                      <p className="text-xs text-muted mt-0.5">{item.variation_names}</p>
                    )}
                    <p className="text-sm font-bold mt-1">
                      {currencyFormat(item.price, decimals, symbol, position)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(index, "decrement")}
                        className="h-7 w-7 flex items-center justify-center rounded bg-surface hover:bg-border/50"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(index, "increment")}
                        className="h-7 w-7 flex items-center justify-center rounded bg-surface hover:bg-border/50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeItem(index)}
                        className="ml-auto p-1 text-danger hover:bg-danger/10 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-4 space-y-3">
            <div className="flex justify-between font-bold text-lg">
              <span>Toplam</span>
              <span>{currencyFormat(total, decimals, symbol, position)}</span>
            </div>
            <Link href="/checkout/cart-list" onClick={onClose}>
              <Button className="w-full rounded-full">Sepete Git</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
