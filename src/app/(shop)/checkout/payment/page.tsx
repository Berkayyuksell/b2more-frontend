"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { checkoutApi } from "@/lib/services";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { useAuthStore } from "@/store/auth-store";
import { useCart } from "@/hooks/use-cart";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderSummary } from "@/components/checkout/order-summary";
import { CouponPanel } from "@/components/checkout/coupon-panel";
import { CartListSkeleton } from "@/components/checkout/cart-list-skeleton";
import { LoadingOverlay } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { SOURCE } from "@/lib/constants";
import { API_URL } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { isSettingEnabled } from "@/lib/settings-utils";
import { isCheckoutAvailable } from "@/lib/cart-calculations";
import { cn } from "@/lib/utils";
import type { PaymentGateway } from "@/types";

export default function PaymentPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const total = useCartStore((s) => s.total);
  const totalTax = useCartStore((s) => s.totalTax);
  const shippingCharge = useCartStore((s) => s.shippingCharge);
  const discount = useCartStore((s) => s.discount);
  const orderType = useCartStore((s) => s.orderType);
  const shippingAddress = useCartStore((s) => s.shippingAddress);
  const billingAddress = useCartStore((s) => s.billingAddress);
  const outletAddress = useCartStore((s) => s.outletAddress);
  const paymentMethod = useCartStore((s) => s.paymentMethod);
  const coupon = useCartStore((s) => s.coupon);
  const setPaymentMethod = useCartStore((s) => s.setPaymentMethod);
  const reset = useCartStore((s) => s.reset);
  const setting = useSettingsStore((s) => s.setting);
  const { initCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cashOnDelivery, setCashOnDelivery] = useState<PaymentGateway | null>(null);
  const [onlineGateways, setOnlineGateways] = useState<PaymentGateway[]>([]);

  const codEnabled = isSettingEnabled(setting?.site_cash_on_delivery);
  const onlineEnabled = isSettingEnabled(setting?.site_online_payment_gateway);

  useEffect(() => {
    initCart().then(() => {
      const currentItems = useCartStore.getState().items;
      if (currentItems.length === 0) {
        router.push("/checkout/cart-list");
        return;
      }

      if (!isCheckoutAvailable(currentItems, user)) {
        toast.error("Sepet tutarı, belirlenen limitin altında olmamalıdır.");
        router.push("/checkout/cart-list");
        return;
      }

      checkoutApi
        .paymentGateways({ status: 5 })
        .then((all) => {
          let cod: PaymentGateway | null = null;
          const online: PaymentGateway[] = [];

          for (const gateway of all) {
            if (gateway.slug === "cashondelivery") {
              cod = gateway;
            } else if (gateway.slug !== "credit") {
              online.push(gateway);
            }
          }

          setCashOnDelivery(cod);
          setOnlineGateways(online);

          if (cod && codEnabled) {
            setPaymentMethod(cod);
          } else if (onlineEnabled && online.length > 0) {
            setPaymentMethod(online[0]);
          }
        })
        .catch(() => toast.error("Ödeme yöntemleri yüklenemedi"))
        .finally(() => setLoading(false));
    });
  }, [initCart, router, setPaymentMethod, user, setting, codEnabled, onlineEnabled]);

  const confirmOrder = async () => {
    if (!paymentMethod.id) {
      toast.error("Lütfen ödeme yöntemi seçin");
      return;
    }

    setSubmitting(true);
    try {
      const form = {
        subtotal: parseFloat(String(subtotal)),
        discount: parseFloat(String(discount)),
        tax: parseFloat(String(totalTax)),
        shipping_charge: parseFloat(String(shippingCharge)),
        total: parseFloat(String(total)),
        order_type: orderType,
        shipping_id: shippingAddress.id || 0,
        billing_id: billingAddress.id || 0,
        outlet_id: outletAddress.id || 0,
        coupon_id: coupon?.id || 0,
        source: SOURCE.WEB,
        payment_method: paymentMethod.id,
        products: JSON.stringify(items),
      };

      const res = await checkoutApi.createOrder(form);
      const orderId = res.data.id;
      const slug = paymentMethod.slug;

      reset();

      if (slug === "cashondelivery") {
        router.push(`/account/order-details/${orderId}?status=success`);
      } else if (slug) {
        window.location.href = `${API_URL}/payment/${slug}/pay/${orderId}`;
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const hasPaymentOptions =
    (codEnabled && cashOnDelivery) || (onlineEnabled && onlineGateways.length > 0);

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
      <LoadingOverlay show={submitting} />
      <CheckoutSteps />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-border shadow-sm overflow-hidden">
            <h4 className="font-bold p-4 border-b border-border">Ödeme Yöntemi Seçin</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 p-4">
              {codEnabled && cashOnDelivery && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod(cashOnDelivery)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2.5 py-4 rounded-lg shadow-sm cursor-pointer border transition-colors",
                    paymentMethod.id === cashOnDelivery.id
                      ? "border-primary/50 bg-accent"
                      : "border-border bg-white hover:border-primary/30",
                  )}
                >
                  <Image
                    src={getImageUrl(cashOnDelivery.image)}
                    alt={cashOnDelivery.name}
                    width={48}
                    height={24}
                    className="h-6 object-contain"
                    unoptimized
                  />
                  <span className="text-xs font-medium text-center">{cashOnDelivery.name}</span>
                </button>
              )}

              {onlineEnabled &&
                onlineGateways.map((gw) => (
                  <button
                    key={gw.id}
                    type="button"
                    onClick={() => setPaymentMethod(gw)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2.5 py-4 rounded-lg shadow-sm cursor-pointer border transition-colors",
                      paymentMethod.id === gw.id
                        ? "border-primary/50 bg-accent"
                        : "border-border bg-white hover:border-primary/30",
                    )}
                  >
                    <Image
                      src={getImageUrl(gw.image)}
                      alt={gw.name}
                      width={48}
                      height={24}
                      className="h-6 object-contain"
                      unoptimized
                    />
                    <span className="text-xs font-medium text-center">{gw.name}</span>
                  </button>
                ))}
            </div>

            {!hasPaymentOptions && (
              <p className="px-4 pb-4 text-sm text-muted">
                Aktif ödeme yöntemi bulunamadı. Lütfen site yöneticisi ile iletişime geçin.
              </p>
            )}
          </div>

          <div className="mt-6 hidden lg:flex gap-4">
            <Link href="/checkout/checkout">
              <Button variant="secondary">Geri Dön</Button>
            </Link>
            <Button onClick={confirmOrder} disabled={submitting || !hasPaymentOptions}>
              {submitting ? "İşleniyor..." : "Siparişi Onayla"}
            </Button>
          </div>
        </div>

        <div>
          <CouponPanel />
          <OrderSummary />
          <div className="mt-4 flex flex-col gap-3 lg:hidden">
            <Link href="/checkout/checkout">
              <Button variant="secondary" className="w-full">Geri Dön</Button>
            </Link>
            <Button
              className="w-full"
              onClick={confirmOrder}
              disabled={submitting || !hasPaymentOptions}
            >
              {submitting ? "İşleniyor..." : "Siparişi Onayla"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
