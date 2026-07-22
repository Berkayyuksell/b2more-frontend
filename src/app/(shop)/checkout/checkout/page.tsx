"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { checkoutApi } from "@/lib/services";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { useAuthStore } from "@/store/auth-store";
import { useCart } from "@/hooks/use-cart";
import { useTranslation } from "@/hooks/use-translation";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderSummary } from "@/components/checkout/order-summary";
import { CouponPanel } from "@/components/checkout/coupon-panel";
import { AddressSelector } from "@/components/checkout/address-selector";
import { CartListSkeleton } from "@/components/checkout/cart-list-skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ORDER_TYPE } from "@/lib/constants";
import { isCheckoutAvailable } from "@/lib/cart-calculations";
import type { Address, Outlet, OrderArea } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const orderType = useCartStore((s) => s.orderType);
  const shippingAddress = useCartStore((s) => s.shippingAddress);
  const billingAddress = useCartStore((s) => s.billingAddress);
  const outletAddress = useCartStore((s) => s.outletAddress);
  const setOrderType = useCartStore((s) => s.setOrderType);
  const setShippingAddress = useCartStore((s) => s.setShippingAddress);
  const setBillingAddress = useCartStore((s) => s.setBillingAddress);
  const setOutletAddress = useCartStore((s) => s.setOutletAddress);
  const recalculate = useCartStore((s) => s.recalculate);
  const setting = useSettingsStore((s) => s.setting);
  const { initCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [orderAreas, setOrderAreas] = useState<OrderArea[]>([]);
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);

  const reloadAddresses = useCallback(async () => {
    const res = await checkoutApi.addresses();
    const list = res.data || [];
    setAddresses(list);
    return list;
  }, []);

  useEffect(() => {
    initCart().then(() => {
      const currentItems = useCartStore.getState().items;
      if (currentItems.length === 0) {
        router.push("/checkout/cart-list");
        return;
      }

      Promise.all([
        checkoutApi.addresses(),
        checkoutApi.outlets(),
        checkoutApi.orderAreas(),
      ])
        .then(([addr, out, areas]) => {
          const addressList = addr.data || [];
          const outletList = out.data || [];
          const areaList = areas.data || [];

          setAddresses(addressList);
          setOutlets(outletList);
          setOrderAreas(areaList);

          if (addressList.length > 0 && !useCartStore.getState().shippingAddress.id) {
            setShippingAddress(addressList[0]);
            setBillingAddress(addressList[0]);
          }
          if (outletList.length > 0 && !useCartStore.getState().outletAddress.id) {
            setOutletAddress(outletList[0]);
          }

          recalculate(setting || undefined, areaList);
        })
        .finally(() => setLoading(false));
    });
  }, [
    initCart,
    router,
    setShippingAddress,
    setBillingAddress,
    setOutletAddress,
    recalculate,
    setting,
  ]);

  const handleShippingSelect = (addr: Address) => {
    setShippingAddress(addr);
    if (billingSameAsShipping) {
      setBillingAddress(addr);
    }
    recalculate(setting || undefined, orderAreas);
  };

  const handleAddressSaved = async (address: Address) => {
    await reloadAddresses();
    setShippingAddress(address);
    if (billingSameAsShipping) {
      setBillingAddress(address);
    }
  };

  const handleBillingAddressSaved = async (address: Address) => {
    await reloadAddresses();
    setBillingAddress(address);
  };

  const handleContinue = () => {
    if (!isCheckoutAvailable(items, user)) {
      toast.error("Sepet tutarı veya adet limitini karşılamıyorsunuz.");
      return;
    }

    if (orderType === ORDER_TYPE.DELIVERY) {
      if (!shippingAddress.id || !billingAddress.id) {
        toast.error(t("message.shipping_and_billing_address"));
        return;
      }
    }

    router.push("/checkout/payment");
  };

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
      <CheckoutSteps />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center rounded-2xl w-fit bg-[#EAF6FF] p-1">
            <button
              type="button"
              onClick={() => {
                setOrderType(ORDER_TYPE.DELIVERY);
                recalculate(setting || undefined, orderAreas);
              }}
              className={cn(
                "py-1.5 px-3.5 rounded-2xl text-sm font-semibold capitalize transition",
                orderType === ORDER_TYPE.DELIVERY ? "bg-white shadow-sm text-focus" : "text-muted",
              )}
            >
              {t("label.delivery")}
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderType(ORDER_TYPE.PICK_UP);
                recalculate(setting || undefined, orderAreas);
              }}
              className={cn(
                "py-1.5 px-3.5 rounded-2xl text-sm font-semibold capitalize transition",
                orderType === ORDER_TYPE.PICK_UP ? "bg-white shadow-sm text-focus" : "text-muted",
              )}
            >
              {t("label.pick_up")}
            </button>
          </div>

          {orderType === ORDER_TYPE.PICK_UP && outlets.length > 0 && (
            <div className="rounded-2xl border border-border shadow-sm overflow-hidden">
              <h4 className="font-bold capitalize p-4 border-b border-border">{t("label.store_location")}</h4>
              <div className="p-4 space-y-3">
                {outlets.map((outlet) => (
                  <label
                    key={outlet.id}
                    className={cn(
                      "flex p-3 border rounded-lg cursor-pointer transition-all",
                      outletAddress.id === outlet.id
                        ? "border-primary/50 bg-[#FFF4F1]"
                        : "border-[#F7F7F7] bg-[#F7F7F7]",
                    )}
                  >
                    <input
                      type="radio"
                      name="outlet"
                      className="mt-1 mr-3"
                      checked={outletAddress.id === outlet.id}
                      onChange={() => setOutletAddress(outlet)}
                    />
                    <span className="text-sm capitalize">
                      <span className="font-semibold">{outlet.name}</span>
                      {" - "}
                      {outlet.address}
                      {outlet.city ? `, ${outlet.city}` : ""}
                      {outlet.state ? `, ${outlet.state}` : ""}
                      {outlet.zip_code ? `, ${outlet.zip_code}` : ""}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {orderType === ORDER_TYPE.DELIVERY && (
            <>
              <AddressSelector
                title={`${t("label.shipping_address")} (${t("label.please_select")})`}
                addresses={addresses}
                selected={shippingAddress}
                onSelect={handleShippingSelect}
                onAddressSaved={handleAddressSaved}
              />

              <label className="flex items-start gap-3 cursor-pointer mb-6">
                <input
                  type="checkbox"
                  checked={billingSameAsShipping}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setBillingSameAsShipping(checked);
                    if (checked && shippingAddress.id) {
                      setBillingAddress(shippingAddress);
                    }
                  }}
                  className="mt-1"
                />
                <span className="text-sm font-medium">
                  {t("message.save_shipping_address_as_a_billing_address")}
                </span>
              </label>

              {!billingSameAsShipping && (
                <AddressSelector
                  title={`${t("label.billing_address")} (${t("label.please_select")})`}
                  addresses={addresses}
                  selected={billingAddress}
                  onSelect={(addr) => setBillingAddress(addr)}
                  onAddressSaved={handleBillingAddressSaved}
                />
              )}
            </>
          )}

          <div className="max-lg:hidden flex items-center justify-between gap-5 pt-4">
            <Link href="/checkout/cart-list">
              <Button variant="secondary" className="rounded-full">{t("button.back_to_cart")}</Button>
            </Link>
            <Button size="lg" onClick={handleContinue} className="rounded-full">
              {t("button.save_and_pay")}
            </Button>
          </div>
        </div>

        <div>
          <CouponPanel />
          <OrderSummary />
          <div className="lg:hidden mt-4 flex flex-col gap-3">
            <Link href="/checkout/cart-list">
              <Button variant="secondary" className="w-full rounded-full">{t("button.back_to_cart")}</Button>
            </Link>
            <Button className="w-full rounded-full" size="lg" onClick={handleContinue}>
              {t("button.save_and_pay")}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
