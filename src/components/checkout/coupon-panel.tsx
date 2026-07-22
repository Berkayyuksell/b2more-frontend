"use client";

import { useEffect, useState } from "react";
import { Percent, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { checkoutApi, couponApi } from "@/lib/services";
import { useCartStore } from "@/store/cart-store";
import { getApiErrorMessage } from "@/lib/api";
import type { Coupon } from "@/types";

export function CouponPanel() {
  const subtotal = useCartStore((s) => s.subtotal);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const activeCoupon = useCartStore((s) => s.coupon);

  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    couponApi.list().then((res) => setCoupons(res.data || [])).catch(() => {});
  }, []);

  const applyCoupon = async (couponCode: string) => {
    if (!couponCode.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await checkoutApi.checkCoupon({ total: subtotal, code: couponCode.trim() });
      setCoupon(res.data);
      setOpen(false);
      setCode("");
      toast.success("Kupon uygulandı");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCode("");
    toast.success("Kupon kaldırıldı");
  };

  if (activeCoupon?.code) {
    return (
      <div className="mb-6 rounded-2xl border border-success bg-success/5 flex items-center gap-3 p-4">
        <div className="relative flex-shrink-0 text-success">
          <Percent className="h-8 w-8 opacity-30" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-success truncate">Kupon uygulandı</p>
          <p className="text-xs text-muted truncate">
            {activeCoupon.currency_discount
              ? `${activeCoupon.currency_discount} tasarruf ettiniz`
              : activeCoupon.code}
          </p>
        </div>
        <button
          type="button"
          onClick={removeCoupon}
          className="p-2 text-danger hover:bg-danger/10 rounded-lg"
          aria-label="Kuponu kaldır"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-6 w-full rounded-2xl border border-primary/30 flex items-center gap-3 p-4 text-left hover:bg-accent/40 transition-colors"
      >
        <div className="relative flex-shrink-0 text-primary">
          <Percent className="h-8 w-8 opacity-30" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-primary">Kupon Uygula</p>
          <p className="text-xs text-muted">Siparişinize indirim kazanın</p>
        </div>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="w-full max-w-sm rounded-xl bg-white shadow-xl mt-10">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <h3 className="text-lg font-bold">Kupon Kodu</h3>
              <button type="button" onClick={() => setOpen(false)} className="p-1 text-danger">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyCoupon(code);
              }}
              className="flex items-stretch px-4 mt-4"
            >
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Kupon kodu"
                className={`h-11 flex-1 px-3 rounded-l-lg border border-r-0 ${
                  error ? "border-danger" : "border-border"
                }`}
              />
              <button
                type="submit"
                disabled={loading}
                className="h-11 px-4 rounded-r-lg bg-primary text-white font-semibold disabled:opacity-50"
              >
                Uygula
              </button>
            </form>

            {error && <p className="px-4 pt-2 text-sm text-danger">{error}</p>}

            {coupons.length > 0 && (
              <div className="p-4 flex flex-col gap-3">
                {coupons.map((item) => (
                  <div key={item.id} className="bg-accent/60 p-4 relative rounded-xl">
                    <span className="inline-block py-1 px-2 rounded text-xs font-medium bg-yellow-300 mb-2">
                      Kod: {item.code}
                    </span>
                    {item.description && (
                      <p className="text-sm font-medium mb-2">{item.description}</p>
                    )}
                    {(item.convert_start_date || item.convert_end_date) && (
                      <p className="text-xs text-muted">
                        {item.convert_start_date} - {item.convert_end_date}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => applyCoupon(item.code)}
                      className="absolute bottom-0 right-0 text-sm font-semibold py-1.5 px-3 rounded-br-xl rounded-tl-xl text-white bg-primary"
                    >
                      Uygula
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="h-4" />
          </div>
        </div>
      )}
    </>
  );
}
