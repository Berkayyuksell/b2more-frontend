"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, CheckCircle, RotateCcw, Wallet } from "lucide-react";
import { fetchOverviewStats, accountApi } from "@/lib/services";
import { useAuthStore } from "@/store/auth-store";
import { useSettingsStore } from "@/store/settings-store";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/spinner";
import { currencyFormat } from "@/lib/currency";
import type { OverviewStats, Order } from "@/types";

export default function AccountOverviewPage() {
  const user = useAuthStore((s) => s.user);
  const setting = useSettingsStore((s) => s.setting);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    Promise.all([
      fetchOverviewStats(),
      accountApi.orders({ per_page: 5 }),
    ])
      .then(([s, orders]) => {
        setStats(s);
        setRecentOrders(orders.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const symbol = setting?.site_default_currency_symbol || "₺";
  const decimals = setting?.site_digit_after_decimal_point ?? 2;

  if (loading) return <PageLoader />;

  const statCards = [
    { label: "Toplam Sipariş", value: stats?.total_orders ?? 0, icon: Package },
    { label: "Tamamlanan", value: stats?.total_complete_orders ?? 0, icon: CheckCircle },
    { label: "İade", value: stats?.total_return_orders ?? 0, icon: RotateCcw },
    {
      label: "Bakiye",
      value: stats?.wallet_balance ?? "0",
      icon: Wallet,
    },
  ];

  return (
    <section className="container py-8">
      <h1 className="text-2xl font-bold mb-2">Merhaba, {user?.name}</h1>
      <p className="text-muted text-sm mb-8">Hesap özetiniz</p>

      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">{label}</p>
                    <p className="font-bold">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <h2 className="font-bold mb-4">Son Siparişler</h2>
          {recentOrders.length === 0 ? (
            <p className="text-muted text-sm">Henüz sipariş yok.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/order-details/${order.id}`}
                  className="flex items-center justify-between rounded-xl border border-border p-4 hover:border-primary/30 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-sm">#{order.order_serial_no}</p>
                    <p className="text-xs text-muted mt-1">{order.order_datetime || order.order_date}</p>
                  </div>
                  <p className="font-bold text-sm">
                    {order.total_currency_price ||
                      order.total_amount_price ||
                      currencyFormat(order.total ?? 0, decimals, symbol)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
