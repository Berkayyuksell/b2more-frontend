"use client";

import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { useAuthStore } from "@/store/auth-store";
import { currencyFormat } from "@/lib/currency";
import { resolveUserCurrency } from "@/lib/user-currency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function OrderSummary() {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const totalTax = useCartStore((s) => s.totalTax);
  const shippingCharge = useCartStore((s) => s.shippingCharge);
  const discount = useCartStore((s) => s.discount);
  const total = useCartStore((s) => s.total);
  const setting = useSettingsStore((s) => s.setting);
  const user = useAuthStore((s) => s.user);

  const userCurrency = resolveUserCurrency(null, user, setting);
  const symbol = userCurrency.symbol;
  const decimals = setting?.site_digit_after_decimal_point ?? 2;
  const position = userCurrency.position;
  const fmt = (n: number) => currencyFormat(n, decimals, symbol, position);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sipariş Özeti</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Ara Toplam</span>
          <span className="font-medium">{fmt(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Vergi</span>
          <span className="font-medium">{fmt(totalTax)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Kargo</span>
          <span className="font-medium">{fmt(shippingCharge)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">İndirim</span>
          <span className="font-medium">{fmt(discount)}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
          <span>Toplam ({items.length} ürün)</span>
          <span>{fmt(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
