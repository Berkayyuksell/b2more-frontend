"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { OrderReceiptContent } from "@/components/account/order-receipt-content";
import { Button } from "@/components/ui/button";
import type { OrderDetails, OrderProduct, SiteSetting } from "@/types";

interface OrderReceiptProps {
  order: OrderDetails;
  orderProducts: OrderProduct[];
  setting: SiteSetting | null;
}

export function OrderReceipt({ order, orderProducts, setting }: OrderReceiptProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const handlePrint = () => window.print();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-6 py-3 capitalize rounded-full whitespace-nowrap text-center font-semibold text-white bg-primary"
      >
        {t("button.download_receipt")}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
          <div className="bg-white rounded-xl w-full max-w-[360px] max-h-[90vh] overflow-y-auto print:max-w-none print:shadow-none">
            <div className="flex items-center justify-between border-b px-4 py-3 print:hidden">
              <h3 className="font-bold">{t("menu.order_receipt")}</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <OrderReceiptContent order={order} orderProducts={orderProducts} setting={setting} />

            <div className="flex gap-3 p-4 border-t print:hidden">
              <Button onClick={handlePrint} className="flex-1">
                <Printer className="h-4 w-4 mr-2" />
                {t("button.download_receipt")}
              </Button>
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
                {t("button.close")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
