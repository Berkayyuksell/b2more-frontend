"use client";

import { X, Printer } from "lucide-react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { currencyFormat } from "@/lib/currency";
import { POS_PAYMENT_METHOD } from "@/lib/admin-enums";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  order: Record<string, unknown> | null;
  company?: Record<string, unknown>;
  onClose: () => void;
  decimals: number;
  symbol: string;
  position: number;
}

export function PosReceiptModal({ open, order, company, onClose, decimals, symbol, position }: Props) {
  if (!open || !order) return null;

  const products = (order.order_products as Record<string, unknown>[]) || [];
  const fmt = (n: unknown) => currencyFormat(Number(n || 0), decimals, symbol, position);

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto print:max-w-none print:shadow-none">
        <div className="flex items-center justify-between border-b px-5 py-4 print:hidden">
          <h3 className="font-bold">Fiş</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5 text-sm" id="pos-receipt">
          {company && (
            <div className="text-center mb-4">
              <p className="font-bold">{String(company.company_name || "")}</p>
              <p className="text-muted text-xs">{String(company.company_address || "")}</p>
              <p className="text-muted text-xs">{String(company.company_phone || "")}</p>
            </div>
          )}
          <p className="font-semibold mb-1">Sipariş #{String(order.order_serial_no)}</p>
          <p className="text-muted text-xs mb-4">{String(order.order_datetime || "")}</p>
          <ul className="space-y-3 border-b border-border pb-4 mb-4">
            {products.map((p, i) => (
              <li key={i} className="flex gap-3">
                <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0">
                  <Image src={getImageUrl(String(p.product_image))} alt="" fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{String(p.product_name)}</p>
                  {p.variation_names != null && String(p.variation_names) !== "" && (
                    <p className="text-xs text-muted">{String(p.variation_names)}</p>
                  )}
                  <p className="text-xs">{Number(p.quantity)} x {String(p.subtotal_currency_price || fmt(p.price))}</p>
                </div>
              </li>
            ))}
          </ul>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>Ara Toplam</dt><dd>{String(order.subtotal_currency_price || fmt(order.subtotal))}</dd></div>
            <div className="flex justify-between"><dt>Vergi</dt><dd>{String(order.tax_currency_price || fmt(order.tax))}</dd></div>
            <div className="flex justify-between"><dt>İndirim</dt><dd>{String(order.discount_currency_price || fmt(order.discount))}</dd></div>
            <div className="flex justify-between font-bold text-base pt-2 border-t"><dt>Toplam</dt><dd>{String(order.total_currency_price || fmt(order.total))}</dd></div>
          </dl>
          <p className="mt-4 text-xs text-muted">
            Ödeme: {POS_PAYMENT_METHOD[Number(order.pos_payment_method)] || String(order.pos_payment_method_name || "-")}
          </p>
        </div>
        <div className="flex gap-3 p-5 border-t print:hidden">
          <Button onClick={handlePrint} className="flex-1"><Printer className="h-4 w-4 mr-2" /> Yazdır</Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Kapat</Button>
        </div>
      </div>
    </div>
  );
}
