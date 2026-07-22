"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Printer } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { adminPosOrderApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { PAYMENT_STATUS, POS_ORDER_STATUS, POS_PAYMENT_METHOD } from "@/lib/admin-enums";

export default function PosOrderShowPage() {
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    adminPosOrderApi.show!(id)
      .then((res) => {
        const data = res.data as Record<string, unknown>;
        setOrder(data);
        setOrderStatus(String(data.status || ""));
        setPaymentStatus(String(data.payment_status || ""));
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const changeOrderStatus = async (status: number) => {
    setActionLoading(true);
    try {
      await adminPosOrderApi.changeStatus(id, { id: Number(id), status });
      toast.success("Sipariş durumu güncellendi");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const changePaymentStatus = async (payment_status: number) => {
    setActionLoading(true);
    try {
      await adminPosOrderApi.changePaymentStatus(id, { id: Number(id), payment_status });
      toast.success("Ödeme durumu güncellendi");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !order) return <PageLoader />;

  const products = (order.order_products as Record<string, unknown>[]) || [];
  const user = (order.order_user || order.user) as Record<string, unknown> | undefined;

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "POS Siparişleri", href: "/admin/pos-orders" },
        { label: String(order.order_serial_no) },
      ]} />

      <AdminCard title={`Sipariş #${order.order_serial_no}`}>
        <div className="flex flex-wrap gap-4 justify-between mb-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600">
                {PAYMENT_STATUS[Number(order.payment_status)] || "-"}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                {POS_ORDER_STATUS[Number(order.status)] || "-"}
              </span>
            </div>
            <ul className="text-sm space-y-1 text-muted">
              <li>{String(order.order_datetime)}</li>
              <li>Ödeme: {String(order.pos_payment_method_name || POS_PAYMENT_METHOD[Number(order.pos_payment_method)] || "-")}</li>
              {order.pos_payment_note != null && String(order.pos_payment_note) !== "" && (
                <li>Not: {String(order.pos_payment_note)}</li>
              )}
              <li>Tip: POS</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={paymentStatus}
              disabled={actionLoading}
              onChange={(e) => { setPaymentStatus(e.target.value); changePaymentStatus(Number(e.target.value)); }}
              className="h-10 rounded-lg border border-primary text-primary px-3 text-sm"
            >
              <option value="5">Ödendi</option>
              <option value="10">Ödenmedi</option>
            </select>
            <select
              value={orderStatus}
              disabled={actionLoading}
              onChange={(e) => { setOrderStatus(e.target.value); changeOrderStatus(Number(e.target.value)); }}
              className="h-10 rounded-lg border border-primary text-primary px-3 text-sm"
            >
              <option value="5">Onaylandı</option>
              <option value="10">Teslim Edildi</option>
            </select>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-1" /> Yazdır
            </Button>
          </div>
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2">
          <AdminCard title="Sipariş Detayları">
            <div className="space-y-4">
              {products.map((p, i) => (
                <div key={i} className="flex gap-3 pb-4 border-b border-border/50 last:border-0">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <Image src={getImageUrl(String(p.product_image))} alt="" fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start gap-2">
                      <span className="bg-heading text-white text-xs w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">{Number(p.quantity)}</span>
                      <div>
                        <p className="font-medium">{String(p.product_name)}</p>
                        {p.variation_names != null && String(p.variation_names) !== "" && (
                          <p className="text-sm text-muted">{String(p.variation_names)}</p>
                        )}
                        <p className="font-semibold text-sm mt-1">{String(p.subtotal_currency_price)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>

        <div className="space-y-6">
          <AdminCard title="Özet">
            <dl className="space-y-2 text-sm">
              <Row label="Ara Toplam" value={order.subtotal_currency_price} />
              <Row label="Vergi" value={order.tax_currency_price} />
              <Row label="İndirim" value={order.discount_currency_price} />
              <div className="flex justify-between font-bold pt-2 border-t">
                <dt>Toplam</dt>
                <dd>{String(order.total_currency_price || order.total_amount_price)}</dd>
              </div>
            </dl>
          </AdminCard>

          {user && (
            <AdminCard title="Müşteri">
              <div className="flex items-center gap-3">
                {user.image != null && String(user.image) !== "" && (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden">
                    <Image src={getImageUrl(String(user.image))} alt="" fill className="object-cover" />
                  </div>
                )}
                <dl className="text-sm space-y-1">
                  <p className="font-medium">{String(user.name)}</p>
                  <p className="text-muted">{String(user.email)}</p>
                  <p className="text-muted">{String(user.country_code || "")}{String(user.phone || "")}</p>
                </dl>
              </div>
            </AdminCard>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link href="/admin/pos-orders">
          <Button variant="outline" size="sm">Listeye Dön</Button>
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd>{value != null ? String(value) : "-"}</dd>
    </div>
  );
}
