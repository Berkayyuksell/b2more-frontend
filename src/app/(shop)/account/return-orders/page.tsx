"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { accountApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { currencyFormat } from "@/lib/currency";
import type { ReturnOrder } from "@/types";

export default function ReturnOrdersPage() {
  const setting = useSettingsStore((s) => s.setting);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<ReturnOrder[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    accountApi
      .returnOrders({ page, per_page: 10 })
      .then((res) => {
        setOrders(res.data || []);
        setLastPage(res.meta?.last_page || 1);
      })
      .finally(() => setLoading(false));
  }, [page]);

  const symbol = setting?.site_default_currency_symbol || "₺";
  const decimals = setting?.site_digit_after_decimal_point ?? 2;

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <h1 className="text-xl font-bold mb-6">İade Siparişleri</h1>
          {loading ? (
            <PageLoader />
          ) : orders.length === 0 ? (
            <p className="text-muted">İade siparişi bulunamadı.</p>
          ) : (
            <>
              <div className="space-y-3">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/return-order-details/${order.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-4 hover:border-primary/30 transition-colors"
                  >
                    <div>
                      <p className="font-semibold">#{order.order_serial_no}</p>
                      <p className="text-xs text-muted mt-1">{order.created_at}</p>
                    </div>
                    <p className="font-bold">
                      {order.total_currency_price ||
                        order.total_amount_price ||
                        currencyFormat(order.total ?? 0, decimals, symbol)}
                    </p>
                  </Link>
                ))}
              </div>
              <Pagination currentPage={page} lastPage={lastPage} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
