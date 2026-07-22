"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { accountApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/spinner";
import { currencyFormat } from "@/lib/currency";
import type { ReturnOrder } from "@/types";

export default function ReturnOrderDetailsPage() {
  const params = useParams();
  const id = Number(params.id);
  const setting = useSettingsStore((s) => s.setting);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<ReturnOrder | null>(null);

  useEffect(() => {
    accountApi
      .returnOrder(id)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  const symbol = setting?.site_default_currency_symbol || "₺";
  const decimals = setting?.site_digit_after_decimal_point ?? 2;

  if (loading || !order) return <PageLoader />;

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <h1 className="text-xl font-bold mb-6">İade Detayı #{order.order_serial_no}</h1>
          <Card>
            <CardHeader>
              <CardTitle>İade Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted">Tarih</p>
                <p className="font-medium">{order.created_at}</p>
              </div>
              <div>
                <p className="text-muted">Toplam</p>
                <p className="font-bold">{currencyFormat(order.total, decimals, symbol)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
