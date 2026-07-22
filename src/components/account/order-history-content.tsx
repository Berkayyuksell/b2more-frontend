"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { accountApi } from "@/lib/services";
import { useTranslation } from "@/hooks/use-translation";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { OrderReceiptByIdModal } from "@/components/account/order-receipt-modal";
import { LoadingOverlay } from "@/components/ui/spinner";
import { Pagination } from "@/components/ui/pagination";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/order-enums";
import type { Order } from "@/types";

function PaginationText({
  from,
  to,
  total,
  t,
}: {
  from: number | null;
  to: number | null;
  total: number;
  t: (key: string) => string;
}) {
  return (
    <p className="first-letter:capitalize text-sm text-muted">
      {t("label.showing")}{" "}
      <b className="text-heading">{from ?? 0}</b> {t("label.to")}{" "}
      <b className="text-heading">{to ?? 0}</b> {t("label.of")}{" "}
      <b className="text-heading">{total}</b> {t("label.results")}
    </p>
  );
}

function OrderActionMenu({
  orderId,
  onDownload,
  t,
}: {
  orderId: number;
  onDownload: () => void;
  t: (key: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative w-fit">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-[30px] h-[30px] flex items-center justify-center rounded-lg text-white bg-primary shadow-sm"
        aria-label={t("label.action")}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      <nav
        className={`rounded-lg shadow-md absolute top-8 right-0 z-30 border border-gray-100 bg-white min-w-[140px] ${
          open ? "block" : "hidden"
        }`}
      >
        <Link
          href={`/account/order-details/${orderId}`}
          onClick={() => setOpen(false)}
          className="block w-full text-left capitalize rounded-lg text-sm py-2 pl-3 pr-5 border-b border-gray-100 transition-all duration-500 hover:bg-gray-50 hover:text-primary"
        >
          {t("label.view")}
        </Link>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onDownload();
          }}
          className="block w-full text-left capitalize rounded-lg text-sm py-2 pl-3 pr-5 transition-all duration-500 hover:bg-gray-50 hover:text-primary"
        >
          {t("label.download")}
        </button>
      </nav>
    </div>
  );
}

export function OrderHistoryContent() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [meta, setMeta] = useState({ from: null as number | null, to: null as number | null, total: 0 });
  const [receiptOrderId, setReceiptOrderId] = useState<number | null>(null);

  const orderStatusLabel = (status: number) => {
    const map: Record<number, string> = {
      [ORDER_STATUS.PENDING]: t("label.pending"),
      [ORDER_STATUS.CONFIRMED]: t("label.confirmed"),
      [ORDER_STATUS.ON_THE_WAY]: t("label.on_the_way"),
      [ORDER_STATUS.DELIVERED]: t("label.delivered"),
      [ORDER_STATUS.CANCELED]: t("label.canceled"),
      [ORDER_STATUS.REJECTED]: t("label.rejected"),
    };
    return map[status] || "";
  };

  const paymentStatusLabel = (status: number) =>
    status === PAYMENT_STATUS.PAID ? t("label.paid") : t("label.unpaid");

  const loadOrders = useCallback((nextPage: number) => {
    setLoading(true);
    accountApi
      .orders({
        paginate: 1,
        page: nextPage,
        per_page: 10,
        order_column: "id",
        order_by: "desc",
      })
      .then((res) => {
        setOrders(res.data || []);
        setLastPage(res.meta?.last_page || 1);
        setMeta({
          from: res.meta?.from ?? null,
          to: res.meta?.to ?? null,
          total: res.meta?.total ?? 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadOrders(page);
  }, [page, loadOrders]);

  return (
    <section className="container py-8">
      <LoadingOverlay show={loading} />

      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <h2 className="capitalize text-2xl font-bold mb-7 text-primary">{t("label.order_history")}</h2>

          <div className="rounded-2xl shadow-card bg-white mobile:mb-20">
            <div className="max-md:overflow-x-auto">
              <table className="w-full text-left text-sm capitalize">
                <thead className="font-semibold border-b-2 border-gray-200">
                  <tr>
                    <th className="p-4">{t("label.order_id")}</th>
                    <th className="p-4">{t("label.products")}</th>
                    <th className="p-4">{t("label.status")}</th>
                    <th className="p-4">{t("label.payment")}</th>
                    <th className="p-4">{t("label.amount")}</th>
                    <th className="p-4">{t("label.action")}</th>
                  </tr>
                </thead>
                <tbody className="font-medium">
                  {orders.length > 0 ? (
                    orders.map((order) => {
                      const status = order.status ?? order.order_status ?? 0;
                      return (
                        <tr key={order.id}>
                          <td className="p-4 border-t border-gray-100">
                            <h5 className="font-semibold mb-1">{order.order_serial_no}</h5>
                            <p className="text-xs text-muted normal-case">{order.order_datetime}</p>
                          </td>
                          <td className="p-4 border-t border-gray-100">
                            {order.order_items ?? 0} {t("label.product")}
                          </td>
                          <td className="p-4 border-t border-gray-100">
                            <span
                              className={`py-1 px-2 rounded-md capitalize ${orderStatusClass(status)}`}
                            >
                              {orderStatusLabel(status)}
                            </span>
                          </td>
                          <td className="p-4 border-t border-gray-100">
                            <span
                              className={`text-xs px-2 py-1 rounded-full capitalize ${paymentStatusClass(order.payment_status)}`}
                            >
                              {paymentStatusLabel(order.payment_status)}
                            </span>
                          </td>
                          <td className="p-4 border-t border-gray-100 normal-case">
                            {order.total_currency_price || order.total_amount_price}
                          </td>
                          <td className="p-4 border-t border-gray-100">
                            <OrderActionMenu
                              orderId={order.id}
                              onDownload={() => setReceiptOrderId(order.id)}
                              t={t}
                            />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    !loading && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted normal-case">
                          Sipariş bulunamadı.
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            {orders.length > 0 && (
              <div className="px-4 py-6 border-t border-gray-100">
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between gap-4">
                  <PaginationText from={meta.from} to={meta.to} total={meta.total} t={t} />
                  <Pagination currentPage={page} lastPage={lastPage} onPageChange={setPage} className="mt-0" />
                </div>
                <div className="sm:hidden">
                  <Pagination currentPage={page} lastPage={lastPage} onPageChange={setPage} className="mt-0" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <OrderReceiptByIdModal orderId={receiptOrderId} onClose={() => setReceiptOrderId(null)} />
    </section>
  );
}
