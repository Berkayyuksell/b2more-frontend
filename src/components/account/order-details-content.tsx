"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { accountApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { useCartStore } from "@/store/cart-store";
import { useTranslation } from "@/hooks/use-translation";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { OrderReceipt } from "@/components/account/order-receipt";
import { LoadingOverlay } from "@/components/ui/spinner";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { API_URL } from "@/lib/api";
import { ORDER_TYPE } from "@/lib/constants";
import {
  ADDRESS_TYPE,
  ORDER_STATUS,
  PAYMENT_STATUS,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/order-enums";
import type { OrderDetails } from "@/types";

interface OrderDetailsContentProps {
  orderId: number;
}

function StatusTracker({
  tracks,
  currentStatus,
}: {
  tracks: { step: number; title: string }[];
  currentStatus: number;
}) {
  return (
    <ul className="w-full flex items-center justify-center pb-12 mt-8">
      {tracks.map((track) => (
        <li key={track.step} className="w-full flex items-center justify-center gap-1 relative">
          <hr
            className={`block border-none w-full h-1 rounded-xl ${
              track.step <= currentStatus ? "bg-success" : "bg-gray-200"
            }`}
          />
          <span
            className={`flex-shrink-0 w-7 h-7 leading-7 text-center rounded-full flex items-center justify-center ${
              track.step <= currentStatus ? "bg-success text-white" : "bg-gray-200"
            }`}
          >
            {track.step <= currentStatus && <Check className="h-4 w-4" />}
          </span>
          <hr
            className={`block border-none w-full h-1 rounded-xl ${
              track.step <= currentStatus ? "bg-success" : "bg-gray-200"
            }`}
          />
          <span className="absolute top-10 left-1/2 -translate-x-1/2 w-14 sm:w-20 text-xs sm:text-sm leading-[18px] text-center capitalize">
            {track.title}
          </span>
        </li>
      ))}
    </ul>
  );
}

function AddressBlock({
  title,
  address,
  t,
}: {
  title: string;
  address: {
    full_name: string;
    country_code: string;
    phone: string;
    email?: string;
    address: string;
    city?: string;
    state?: string;
    country?: string;
    zip_code?: string;
  };
  t: (key: string) => string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 mb-6">
      <h3 className="p-4 capitalize font-bold text-center">{title}</h3>
      <ul className="p-4 flex flex-col gap-2.5 border-t border-dashed border-gray-100">
        <li className="flex flex-wrap sm:flex-nowrap gap-2">
          <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">{t("label.name")}:</span>
          <span className="text-sm font-normal capitalize">{address.full_name}</span>
        </li>
        <li className="flex flex-wrap sm:flex-nowrap gap-2">
          <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">{t("label.phone")}:</span>
          <span className="text-sm font-normal capitalize" dir="ltr">
            {address.country_code} {address.phone}
          </span>
        </li>
        {address.email && (
          <li className="flex flex-wrap sm:flex-nowrap gap-2">
            <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">{t("label.email")}:</span>
            <span className="text-sm font-normal">{address.email}</span>
          </li>
        )}
        <li className="flex flex-wrap sm:flex-nowrap gap-2">
          <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">{t("label.address")}:</span>
          <span className="text-sm font-normal capitalize">
            {address.address && <span>{address.address}</span>}
            <span className={address.address ? "block mt-2" : "block"}>
              {[address.city, address.state, address.country, address.zip_code]
                .filter(Boolean)
                .join(", ")}
            </span>
          </span>
        </li>
      </ul>
    </div>
  );
}

export function OrderDetailsContent({ orderId }: OrderDetailsContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const setting = useSettingsStore((s) => s.setting);
  const resetCart = useCartStore((s) => s.reset);

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const deliveryTracks = useMemo(
    () => [
      { step: ORDER_STATUS.PENDING, title: t("label.order_pending") },
      { step: ORDER_STATUS.CONFIRMED, title: t("label.order_confirmed") },
      { step: ORDER_STATUS.ON_THE_WAY, title: t("label.order_on_the_way") },
      { step: ORDER_STATUS.DELIVERED, title: t("label.order_delivered") },
    ],
    [t],
  );

  const pickupTracks = useMemo(
    () => [
      { step: ORDER_STATUS.PENDING, title: t("label.order_pending") },
      { step: ORDER_STATUS.CONFIRMED, title: t("label.order_confirmed") },
      { step: ORDER_STATUS.DELIVERED, title: t("label.order_delivered") },
    ],
    [t],
  );

  const loadOrder = useCallback(() => {
    setLoading(true);
    return accountApi
      .order(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => {
        toast.error(getApiErrorMessage(err));
        setOrder(null);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    if (searchParams.get("status") === "success") {
      setShowSuccessModal(true);
    }
  }, [searchParams]);

  const orderStatus = order?.status ?? order?.order_status ?? 0;
  const orderProducts = order?.order_products || [];
  const totalQuantity = orderProducts.reduce((sum, item) => sum + item.quantity, 0);
  const orderAddresses = order?.order_address || [];
  const outletAddress = order?.outlet_address;
  const hasOutlet = outletAddress && Object.keys(outletAddress).length > 0;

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

  const orderTypeLabel = (type: number) =>
    type === ORDER_TYPE.DELIVERY ? t("label.delivery") : t("label.pick_up");

  const dismissSuccessModal = () => {
    setShowSuccessModal(false);
    resetCart();
    router.replace(`/account/order-details/${orderId}`);
  };

  const handleCancelOrder = async () => {
    if (!confirm("Siparişinizi iptal etmek istediğinize emin misiniz?")) return;

    setLoading(true);
    try {
      const res = await accountApi.changeOrderStatus(orderId, ORDER_STATUS.CANCELED);
      setOrder(res.data);
      toast.success(t("label.canceled"));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const confirmImage =
    setting?.image_confirm || `${API_URL}/images/required/confirm.gif`;

  const showTracker =
    order &&
    orderStatus !== ORDER_STATUS.CANCELED &&
    orderStatus !== ORDER_STATUS.REJECTED;

  return (
    <section className="container py-8">
      <LoadingOverlay show={loading} />

      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-7">
            <button
              type="button"
              onClick={() => router.back()}
              className="text-primary hover:opacity-80"
              aria-label={t("button.back")}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="capitalize text-xl font-bold text-primary">{t("label.order_details")}</h2>
          </div>

          {!order && !loading ? (
            <p className="text-muted">Sipariş bulunamadı.</p>
          ) : order ? (
            <>
              <div className="rounded-2xl shadow-card p-4 sm:p-6 mb-6 bg-white">
                <div className="text-center mb-10">
                  <h3 className="text-xl font-semibold capitalize mb-4">{t("message.thank_you")}</h3>
                  <p className="text-sm font-medium mb-3">{t("message.order_status_follows")}</p>
                  <h4 className="text-sm font-semibold">
                    {t("label.order_id")}:{" "}
                    <span className="text-primary">#{order.order_serial_no}</span>
                  </h4>

                  {showTracker && order.order_type === ORDER_TYPE.DELIVERY && (
                    <StatusTracker tracks={deliveryTracks} currentStatus={orderStatus} />
                  )}

                  {showTracker && order.order_type === ORDER_TYPE.PICK_UP && (
                    <StatusTracker tracks={pickupTracks} currentStatus={orderStatus} />
                  )}

                  {orderStatus === ORDER_STATUS.CANCELED && (
                    <div className="flex items-center justify-center gap-2 py-3 sm:py-4 px-7 sm:px-10 mx-auto mt-6 rounded-2xl border border-[#FB4E4E] text-[#FB4E4E] bg-white">
                      <XCircle className="sm:text-xl h-5 w-5" />
                      <span className="sm:text-lg font-bold capitalize whitespace-nowrap">
                        {t("label.order_cancelled")}
                      </span>
                    </div>
                  )}

                  {orderStatus === ORDER_STATUS.REJECTED && (
                    <div className="flex items-center justify-center gap-2 py-3 sm:py-4 px-7 sm:px-10 mx-auto mt-6 rounded-2xl border border-[#FB4E4E] text-[#FB4E4E] bg-white">
                      <XCircle className="sm:text-xl h-5 w-5" />
                      <span className="sm:text-lg font-bold capitalize whitespace-nowrap">
                        {t("label.order_rejected")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-5">
                    <div className="p-4 mb-6 rounded-2xl border border-gray-100">
                      <ul className="flex flex-col gap-2.5">
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.order_id")}:
                          </span>
                          <span className="text-sm font-semibold capitalize">#{order.order_serial_no}</span>
                        </li>
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.order_date")}:
                          </span>
                          <span className="text-sm font-normal capitalize">
                            {order.order_date} {order.order_time}
                          </span>
                        </li>
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.order_type")}:
                          </span>
                          <span className="text-sm capitalize">{orderTypeLabel(order.order_type ?? 0)}</span>
                        </li>
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.order_status")}:
                          </span>
                          <span
                            className={`text-sm capitalize px-2 rounded-3xl ${orderStatusClass(orderStatus)}`}
                          >
                            {orderStatusLabel(orderStatus)}
                          </span>
                        </li>
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.payment_status")}:
                          </span>
                          <span
                            className={`text-sm capitalize px-2 rounded-3xl ${paymentStatusClass(order.payment_status)}`}
                          >
                            {paymentStatusLabel(order.payment_status)}
                          </span>
                        </li>
                        <li className="flex flex-wrap sm:flex-nowrap gap-2">
                          <span className="text-sm font-semibold capitalize w-28 flex-shrink-0">
                            {t("label.payment_method")}:
                          </span>
                          <span className="text-sm font-normal capitalize">
                            {order.payment_method_name || order.payment_method}
                          </span>
                        </li>
                      </ul>
                    </div>

                    {order.order_type === ORDER_TYPE.DELIVERY &&
                      orderAddresses.map((address) => (
                        <AddressBlock
                          key={address.id}
                          title={
                            address.address_type === ADDRESS_TYPE.SHIPPING
                              ? t("label.shipping_address")
                              : t("label.billing_address")
                          }
                          address={address}
                          t={t}
                        />
                      ))}

                    {order.order_type === ORDER_TYPE.PICK_UP && hasOutlet && outletAddress && (
                      <div className="rounded-2xl border border-gray-100">
                        <h3 className="p-4 capitalize font-bold text-center">
                          {t("label.pick_up_address")}
                        </h3>
                        <ul className="p-4 flex flex-col gap-2.5 border-t border-dashed border-gray-100">
                          <li className="flex flex-wrap sm:flex-nowrap gap-2">
                            <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">
                              {t("label.name")}:
                            </span>
                            <span className="text-sm font-normal capitalize">{outletAddress.name}</span>
                          </li>
                          {outletAddress.phone && (
                            <li className="flex flex-wrap sm:flex-nowrap gap-2">
                              <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">
                                {t("label.phone")}:
                              </span>
                              <span className="text-sm font-normal capitalize" dir="ltr">
                                {outletAddress.country_code} {outletAddress.phone}
                              </span>
                            </li>
                          )}
                          {outletAddress.email && (
                            <li className="flex flex-wrap sm:flex-nowrap gap-2">
                              <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">
                                {t("label.email")}:
                              </span>
                              <span className="text-sm font-normal">{outletAddress.email}</span>
                            </li>
                          )}
                          <li className="flex flex-wrap sm:flex-nowrap gap-2">
                            <span className="text-sm font-semibold capitalize w-20 flex-shrink-0">
                              {t("label.address")}:
                            </span>
                            <span className="text-sm font-normal capitalize">
                              {outletAddress.address && <span>{outletAddress.address}</span>}
                              <span className={outletAddress.address ? "block mt-2" : "block"}>
                                {[outletAddress.city, outletAddress.state, outletAddress.zip_code]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            </span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-7">
                    <div className="rounded-2xl border border-gray-100">
                      <h3 className="p-4 capitalize font-bold text-center">
                        {t("label.order_summary")}
                        <span className="block text-sm font-medium mt-1">
                          {totalQuantity} {t("label.product")}
                        </span>
                      </h3>

                      <ul className="border-b border-t border-dashed border-gray-100">
                        {orderProducts.map((orderProduct) => (
                          <li
                            key={orderProduct.id}
                            className="py-4 mx-4 flex gap-3 border-b last:border-0 border-dashed border-gray-100"
                          >
                            <Image
                              src={getImageUrl(orderProduct.product_image)}
                              alt={orderProduct.product_name}
                              width={56}
                              height={56}
                              className="w-14 h-14 object-cover rounded-md flex-shrink-0"
                              unoptimized
                            />
                            <div className="flex-auto overflow-hidden">
                              <h4
                                className={`text-sm capitalize whitespace-nowrap overflow-hidden text-ellipsis ${
                                  !orderProduct.variation_names ? "mb-4" : ""
                                }`}
                              >
                                {orderProduct.product_name}
                              </h4>
                              {orderProduct.variation_names && (
                                <p className="text-sm overflow-hidden">{orderProduct.variation_names}</p>
                              )}
                              <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-8">
                                  <span className="text-sm font-semibold">
                                    {orderProduct.subtotal_currency_price}
                                  </span>
                                  <span className="text-sm font-medium">
                                    {t("label.quantity")}: {orderProduct.quantity}
                                  </span>
                                </div>
                                {orderStatus === ORDER_STATUS.DELIVERED &&
                                  !orderProduct.product_user_review &&
                                  orderProduct.product_slug && (
                                    <Link
                                      href={`/account/write-review/${orderProduct.product_slug}`}
                                      className="text-sm font-semibold capitalize py-1 px-3 rounded-full whitespace-nowrap bg-[#FFF4F1] text-primary transition-all duration-500 hover:text-white hover:bg-primary"
                                    >
                                      {t("button.write_review")}
                                    </Link>
                                  )}
                                {orderStatus === ORDER_STATUS.DELIVERED &&
                                  orderProduct.product_user_review &&
                                  orderProduct.product_slug &&
                                  orderProduct.product_user_review_id && (
                                    <Link
                                      href={`/account/write-review/${orderProduct.product_slug}?reviewId=${orderProduct.product_user_review_id}`}
                                      className="text-sm font-semibold capitalize py-1 px-3 rounded-full whitespace-nowrap bg-[#FFF4F1] text-primary transition-all duration-500 hover:text-white hover:bg-primary"
                                    >
                                      {t("button.edit_review")}
                                    </Link>
                                  )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <ul className="flex flex-col gap-2 py-4 mx-4 border-b border-dashed border-[#EFF0F6]">
                        <li className="flex items-center justify-between">
                          <span className="capitalize">{t("label.subtotal")}</span>
                          <span className="font-medium">{order.subtotal_currency_price}</span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span className="capitalize">{t("label.tax_fee")}</span>
                          <span className="font-medium">{order.tax_currency_price}</span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span className="capitalize">{t("label.shipping_charge")}</span>
                          <span className="font-medium">{order.shipping_charge_currency_price}</span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span className="capitalize">{t("label.discount")}</span>
                          <span className="font-medium">{order.discount_currency_price}</span>
                        </li>
                      </ul>

                      <div className="flex items-center justify-between py-3 px-4">
                        <span className="capitalize font-bold">{t("label.total")}</span>
                        <span className="capitalize font-bold">{order.total_currency_price}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {orderStatus !== ORDER_STATUS.CANCELED && (
                <div className="flex flex-wrap gap-6 mobile:mb-20">
                  <OrderReceipt order={order} orderProducts={orderProducts} setting={setting} />
                  {orderStatus === ORDER_STATUS.PENDING && (
                    <button
                      type="button"
                      onClick={handleCancelOrder}
                      className="px-6 py-3 capitalize rounded-full whitespace-nowrap text-center font-semibold border border-danger text-danger bg-white"
                    >
                      {t("button.cancel_order")}
                    </button>
                  )}
                  {orderStatus === ORDER_STATUS.DELIVERED && order.return_and_refund && (
                    <Link
                      href={`/account/return-request/${order.id}`}
                      className="px-6 py-3 capitalize rounded-full whitespace-nowrap text-center font-semibold border border-danger text-danger bg-white"
                    >
                      {t("button.return_request")}
                    </Link>
                  )}
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 p-3 w-screen h-dvh overflow-y-auto bg-black/50 flex items-start justify-center pt-16">
          <div className="w-full rounded-xl mx-auto bg-white max-w-[360px] relative">
            <div className="px-4 py-5">
              <button
                type="button"
                onClick={dismissSuccessModal}
                className="absolute top-3 right-3 text-[#E93C3C]"
                aria-label={t("button.close")}
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="font-medium text-center mb-5">{t("message.thank_you_for_your_order")}</h3>
              <Image
                src={confirmImage}
                alt="confirm"
                width={120}
                height={120}
                className="w-[120px] mx-auto mb-5"
                unoptimized
              />
              <h4 className="font-semibold text-center mb-5">
                {t("message.your_order_is_successfully_placed")}
              </h4>
              <button
                type="button"
                onClick={dismissSuccessModal}
                className="w-full rounded-lg bg-primary text-white py-3 font-semibold normal-case"
              >
                {t("button.see_your_order_details")}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
