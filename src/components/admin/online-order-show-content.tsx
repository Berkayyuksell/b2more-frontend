"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  Mail,
  MapPin,
  Phone,
  Printer,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { adminOnlineOrderApi, adminSettingsApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CachedImage } from "@/components/ui/cached-image";
import { OrderReceiptContent } from "@/components/account/order-receipt-content";
import { getApiErrorMessage } from "@/lib/api";
import { ORDER_TYPE } from "@/lib/constants";
import {
  ADDRESS_TYPE,
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/order-enums";
import { ORDER_TYPE as ADMIN_ORDER_TYPE } from "@/lib/admin-enums";
import type { OrderDetails, OrderProduct, SiteSetting } from "@/types";

const DELIVERY_STATUS_OPTIONS = [
  { value: ORDER_STATUS.CONFIRMED, label: ORDER_STATUS_LABELS[ORDER_STATUS.CONFIRMED] },
  { value: ORDER_STATUS.ON_THE_WAY, label: ORDER_STATUS_LABELS[ORDER_STATUS.ON_THE_WAY] },
  { value: ORDER_STATUS.DELIVERED, label: ORDER_STATUS_LABELS[ORDER_STATUS.DELIVERED] },
];

const PICKUP_STATUS_OPTIONS = [
  { value: ORDER_STATUS.CONFIRMED, label: ORDER_STATUS_LABELS[ORDER_STATUS.CONFIRMED] },
  { value: ORDER_STATUS.DELIVERED, label: ORDER_STATUS_LABELS[ORDER_STATUS.DELIVERED] },
];

const PAYMENT_OPTIONS = [
  { value: PAYMENT_STATUS.PAID, label: PAYMENT_STATUS_LABELS[PAYMENT_STATUS.PAID] },
  { value: PAYMENT_STATUS.UNPAID, label: PAYMENT_STATUS_LABELS[PAYMENT_STATUS.UNPAID] },
];

type OrderRecord = Record<string, unknown> & OrderDetails & { currency_symbol?: string; reason?: string };

function unwrapOrderResponse(res: unknown): OrderRecord {
  const payload = res as { data?: OrderRecord };
  return (payload.data ?? res) as OrderRecord;
}

function formatAddress(parts: (string | undefined | null)[]): string {
  return parts.filter(Boolean).join(", ");
}

export function OnlineOrderShowContent({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [company, setCompany] = useState<SiteSetting | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<number>(PAYMENT_STATUS.UNPAID);
  const [orderStatus, setOrderStatus] = useState<number>(ORDER_STATUS.PENDING);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminOnlineOrderApi.show(id);
      const data = res.data as OrderRecord;
      setOrder(data);
      setPaymentStatus(Number(data.payment_status ?? PAYMENT_STATUS.UNPAID));
      setOrderStatus(Number(data.status ?? ORDER_STATUS.PENDING));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    adminSettingsApi.company
      .get()
      .then((res) => setCompany((res.data || null) as unknown as SiteSetting))
      .catch(() => setCompany(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAccept = async () => {
    if (!confirm("Siparişi onaylamak istediğinize emin misiniz? Bu işlemden sonra sipariş iptal edilemez.")) {
      return;
    }
    setActionLoading(true);
    try {
      const res = await adminOnlineOrderApi.changeStatus(id, { status: ORDER_STATUS.CONFIRMED });
      const data = unwrapOrderResponse(res);
      setOrder((prev) => ({ ...prev, ...data }));
      setOrderStatus(Number(data.status));
      toast.success("Sipariş onaylandı");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      setRejectError("Red sebebi zorunludur");
      return;
    }
    setActionLoading(true);
    setRejectError("");
    try {
      const res = await adminOnlineOrderApi.changeStatus(id, {
        status: ORDER_STATUS.REJECTED,
        reason: rejectReason.trim(),
      });
      const data = unwrapOrderResponse(res);
      setOrder((prev) => ({ ...prev, ...data }));
      setOrderStatus(Number(data.status));
      setRejectOpen(false);
      setRejectReason("");
      toast.success("Sipariş reddedildi");
    } catch (err) {
      setRejectError(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handlePaymentChange = async (value: number) => {
    setPaymentStatus(value);
    setActionLoading(true);
    try {
      const res = await adminOnlineOrderApi.changePaymentStatus(id, { payment_status: value });
      const data = unwrapOrderResponse(res);
      setOrder((prev) => ({ ...prev, ...data }));
      toast.success("Ödeme durumu güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      if (order) setPaymentStatus(Number(order.payment_status));
    } finally {
      setActionLoading(false);
    }
  };

  const handleOrderStatusChange = async (value: number) => {
    setOrderStatus(value);
    setActionLoading(true);
    try {
      const res = await adminOnlineOrderApi.changeStatus(id, { status: value });
      const data = unwrapOrderResponse(res);
      setOrder((prev) => ({ ...prev, ...data }));
      setOrderStatus(Number(data.status));
      toast.success("Sipariş durumu güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      if (order) setOrderStatus(Number(order.status));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-muted mb-4">Sipariş bulunamadı</p>
        <Link href="/admin/online-orders">
          <Button variant="outline">Listeye Dön</Button>
        </Link>
      </div>
    );
  }

  const products = (order.order_products as OrderProduct[]) || [];
  const addresses = (order.order_address as OrderRecord["order_address"]) || [];
  const user = order.user;
  const outletAddress = order.outlet_address;
  const totalQty = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  const isPending = Number(order.status) === ORDER_STATUS.PENDING;
  const isClosed =
    Number(order.status) === ORDER_STATUS.REJECTED ||
    Number(order.status) === ORDER_STATUS.CANCELED;
  const statusOptions =
    Number(order.order_type) === ORDER_TYPE.DELIVERY
      ? DELIVERY_STATUS_OPTIONS
      : PICKUP_STATUS_OPTIONS;

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: "Online Siparişler", href: "/admin/online-orders" },
          { label: `#${order.order_serial_no}` },
        ]}
      />

      <div className="rounded-xl border border-border bg-white shadow-sm mb-6 p-5">
        <div className="flex flex-wrap gap-y-5 items-end justify-between">
          <div>
            <div className="flex flex-wrap items-start gap-y-2 gap-x-6 mb-5">
              <p className="text-2xl font-medium">
                Sipariş No:{" "}
                <span className="text-heading">#{order.order_serial_no}</span>
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className={`text-sm capitalize px-2 py-0.5 rounded-full ${paymentStatusClass(Number(order.payment_status))}`}
                >
                  {PAYMENT_STATUS_LABELS[Number(order.payment_status)] || "-"}
                </span>
                <span
                  className={`text-sm capitalize px-2 py-0.5 rounded-full ${orderStatusClass(Number(order.status))}`}
                >
                  {ORDER_STATUS_LABELS[Number(order.status)] || "-"}
                </span>
              </div>
            </div>
            <ul className="flex flex-col gap-2 text-xs text-muted">
              <li className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{order.order_datetime}</span>
              </li>
              <li>
                Ödeme Tipi:{" "}
                <span className="text-heading">{order.payment_method_name || "-"}</span>
              </li>
              <li>
                Sipariş Tipi:{" "}
                <span className="text-heading">
                  {ADMIN_ORDER_TYPE[Number(order.order_type)] || "-"}
                </span>
              </li>
              <li>
                Para Birimi:{" "}
                <span className="text-heading font-semibold">
                  {String(order.currency_code ?? "")}
                  {order.currency_symbol ? ` (${String(order.currency_symbol)})` : ""}
                </span>
              </li>
            </ul>
          </div>

          {isPending && (
            <div className="flex flex-wrap gap-3">
              <Button
                variant="danger"
                size="sm"
                disabled={actionLoading}
                onClick={() => setRejectOpen(true)}
              >
                <X className="h-4 w-4 mr-1" /> Reddet
              </Button>
              <Button
                size="sm"
                className="bg-[#2AC769] hover:bg-[#24a858]"
                disabled={actionLoading}
                onClick={handleAccept}
              >
                <Check className="h-4 w-4 mr-1" /> Onayla
              </Button>
            </div>
          )}

          {!isPending && !isClosed && (
            <div className="flex flex-wrap gap-3">
              <select
                value={paymentStatus}
                disabled={actionLoading}
                onChange={(e) => handlePaymentChange(Number(e.target.value))}
                className="text-sm capitalize h-[38px] rounded border border-primary bg-white text-primary px-4 pr-8"
              >
                {PAYMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {(Number(order.order_type) === ORDER_TYPE.DELIVERY ||
                Number(order.order_type) === ORDER_TYPE.PICK_UP) && (
                <select
                  value={orderStatus}
                  disabled={actionLoading}
                  onChange={(e) => handleOrderStatusChange(Number(e.target.value))}
                  className="text-sm capitalize h-[38px] rounded border border-primary bg-white text-primary px-4 pr-8"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              <Button size="sm" onClick={() => setReceiptOpen(true)}>
                <Printer className="h-4 w-4 mr-1" /> Fatura Yazdır
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <AdminCard title={`Sipariş Detayları (${totalQty})`}>
            <div className="space-y-4 pl-3">
              {products.map((product, index) => (
                <div
                  key={product.id ?? index}
                  className="flex items-center gap-3 relative pb-4 border-b border-border/50 last:border-0 last:pb-0"
                >
                  <span className="absolute top-1 -left-3 text-sm w-[26px] h-[26px] leading-[26px] text-center rounded-full text-white bg-heading">
                    {product.quantity}
                  </span>
                  <CachedImage
                    path={product.product_image}
                    alt={product.product_name}
                    width={64}
                    height={64}
                    sizes="64px"
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0 ml-2"
                  />
                  <div className="flex-auto min-w-0">
                    <h4 className="text-sm font-medium capitalize truncate">{product.product_name}</h4>
                    {product.variation_names && (
                      <p className="text-sm text-muted truncate">{product.variation_names}</p>
                    )}
                    <p className="text-sm font-semibold mt-1">
                      {product.subtotal_currency_price || product.total_currency_price}
                    </p>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <p className="text-sm text-muted text-center py-4">Ürün bulunamadı</p>
              )}
            </div>
          </AdminCard>

          {Number(order.status) === ORDER_STATUS.REJECTED && order.reason && (
            <AdminCard title="Red Sebebi">
              <p className="text-sm">{String(order.reason)}</p>
            </AdminCard>
          )}
        </div>

        <div className="space-y-6">
      <AdminCard title="Özet">
            <ul className="space-y-2 pb-3 mb-3 border-b border-dashed border-border">
              <SummaryRow label="Ara Toplam" value={order.subtotal_currency_price} />
              <SummaryRow label="Vergi" value={order.tax_currency_price} />
              <SummaryRow label="İndirim" value={order.discount_currency_price} />
              <SummaryRow
                label="Kargo"
                value={order.shipping_charge_currency_price}
                valueClassName="font-semibold text-[#1AB759]"
              />
            </ul>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold">Toplam</h4>
              <h5 className="text-sm font-bold">{order.total_currency_price}</h5>
            </div>
          </AdminCard>

          {Number(order.order_type) === ORDER_TYPE.DELIVERY &&
            addresses.map((address) => (
              <AdminCard
                key={address.id}
                title={
                  address.address_type === ADDRESS_TYPE.SHIPPING
                    ? "Teslimat Adresi"
                    : "Fatura Adresi"
                }
              >
                <AddressBlock
                  name={address.full_name}
                  image={user?.image}
                  email={address.email}
                  phone={`${address.country_code || ""}${address.phone || ""}`}
                  location={formatAddress([
                    address.address,
                    address.city,
                    address.state,
                    address.country,
                    address.zip_code,
                  ])}
                />
              </AdminCard>
            ))}

          {Number(order.order_type) === ORDER_TYPE.PICK_UP && user && (
            <AdminCard title="Mağazadan Teslim Adresi">
              <AddressBlock
                name={user.name}
                image={user.image}
                email={user.email}
                phone={`${user.country_code || ""}${user.phone || ""}`}
                location={formatAddress([
                  outletAddress?.address,
                  outletAddress?.city,
                  outletAddress?.state,
                  outletAddress?.country,
                  outletAddress?.zip_code,
                ])}
              />
            </AdminCard>
          )}
        </div>
      </div>

      <Link href="/admin/online-orders" className="inline-block mt-6">
        <Button variant="outline">Listeye Dön</Button>
      </Link>

      {rejectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Red Sebebi</h3>
            <form onSubmit={handleReject}>
              <Label className="mb-1 block text-sm">Sebep *</Label>
              <Input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className={rejectError ? "border-danger" : ""}
              />
              {rejectError && <p className="text-xs text-danger mt-1">{rejectError}</p>}
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={actionLoading}>
                  Kaydet
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRejectOpen(false);
                    setRejectReason("");
                    setRejectError("");
                  }}
                >
                  Kapat
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {receiptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
          <div className="bg-white rounded-xl w-full max-w-[360px] max-h-[90vh] overflow-y-auto print:max-w-none print:shadow-none">
            <div className="flex items-center justify-between border-b px-4 py-3 print:hidden">
              <h3 className="font-bold">Sipariş Faturası</h3>
              <button type="button" onClick={() => setReceiptOpen(false)} aria-label="Kapat">
                <X className="h-5 w-5" />
              </button>
            </div>
            <OrderReceiptContent
              order={order}
              orderProducts={products}
              setting={company}
            />
            <div className="flex gap-3 p-4 border-t print:hidden">
              <Button onClick={() => window.print()} className="flex-1">
                <Printer className="h-4 w-4 mr-2" /> Yazdır
              </Button>
              <Button variant="outline" onClick={() => setReceiptOpen(false)} className="flex-1">
                Kapat
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value?: string | null;
  valueClassName?: string;
}) {
  return (
    <li className="flex items-center justify-between text-sm">
      <span className="capitalize text-muted">{label}</span>
      <span className={`capitalize ${valueClassName || "text-heading"}`}>{value || "-"}</span>
    </li>
  );
}

function AddressBlock({
  name,
  image,
  email,
  phone,
  location,
}: {
  name?: string;
  image?: string;
  email?: string;
  phone?: string;
  location?: string;
}) {
  return (
    <>
      <div className="flex items-center gap-3 mb-4">
        {image ? (
          <CachedImage
            path={image}
            alt={name || ""}
            width={32}
            height={32}
            sizes="32px"
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-surface" />
        )}
        <h4 className="font-semibold text-sm capitalize text-heading">{name || "-"}</h4>
      </div>
      <ul className="flex flex-col gap-3 py-4 border-t border-border/50 text-xs">
        {email && (
          <li className="flex items-center gap-2.5">
            <Mail className="h-3.5 w-3.5 text-muted" />
            <span>{email}</span>
          </li>
        )}
        {phone && (
          <li className="flex items-center gap-2.5">
            <Phone className="h-3.5 w-3.5 text-muted" />
            <span dir="ltr">{phone}</span>
          </li>
        )}
        {location && (
          <li className="flex items-start gap-2.5">
            <MapPin className="h-3.5 w-3.5 text-muted mt-0.5" />
            <span>{location}</span>
          </li>
        )}
      </ul>
    </>
  );
}
