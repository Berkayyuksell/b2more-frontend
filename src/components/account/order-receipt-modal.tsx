"use client";

import { useEffect, useState } from "react";
import { Printer, X } from "lucide-react";
import { toast } from "sonner";
import { accountApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { useTranslation } from "@/hooks/use-translation";
import { OrderReceiptContent } from "@/components/account/order-receipt-content";
import { LoadingOverlay } from "@/components/ui/spinner";
import { getApiErrorMessage } from "@/lib/api";
import type { OrderDetails } from "@/types";

interface OrderReceiptByIdModalProps {
  orderId: number | null;
  onClose: () => void;
}

export function OrderReceiptByIdModal({ orderId, onClose }: OrderReceiptByIdModalProps) {
  const { t } = useTranslation();
  const setting = useSettingsStore((s) => s.setting);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderDetails | null>(null);

  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      return;
    }

    setLoading(true);
    accountApi
      .order(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => {
        toast.error(getApiErrorMessage(err));
        onClose();
      })
      .finally(() => setLoading(false));
  }, [orderId, onClose]);

  if (!orderId) return null;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-3 overflow-y-auto">
      <LoadingOverlay show={loading} />
      {!loading && order && (
        <div className="w-full max-w-[302px] mx-auto bg-white mt-8 print:mt-0 print:max-w-none">
          <div className="flex items-center justify-end gap-2 p-3 border-b print:hidden">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2 px-4 rounded bg-[#FB4E4E] text-white text-xs capitalize"
            >
              <X className="h-4 w-4" />
              {t("button.close")}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 py-2 px-4 rounded bg-[#1AB759] text-white text-xs capitalize"
            >
              <Printer className="h-4 w-4" />
              {t("button.print_invoice")}
            </button>
          </div>
          <OrderReceiptContent
            order={order}
            orderProducts={order.order_products || []}
            setting={setting}
          />
        </div>
      )}
    </div>
  );
}
