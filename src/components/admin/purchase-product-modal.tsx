"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { adminProductApi } from "@/lib/admin-api";
import { type PurchaseLineItem } from "@/lib/purchase-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DraftProduct {
  name: string;
  quantity: number;
  tax_id: number[];
  price: number;
  discount: number;
  variation_id: number;
  variation_names: string;
  product_id: number;
  is_variation: boolean;
  sku: string;
  mode: "add" | "edit";
}

interface VariationNode {
  id: number;
  sku?: string;
  product_attribute_option_name?: string;
  product_attribute_name?: string;
}

interface Props {
  open: boolean;
  item: DraftProduct;
  taxes: { id: number; name: string; tax_rate: number }[];
  onClose: () => void;
  onSubmit: (item: DraftProduct) => void;
}

export function PurchaseProductModal({ open, item, taxes, onClose, onSubmit }: Props) {
  const [draft, setDraft] = useState<DraftProduct>(item);
  const [variations, setVariations] = useState<VariationNode[]>([]);
  const [childVariations, setChildVariations] = useState<VariationNode[]>([]);
  const [selectedIndex, setSelectedIndex] = useState("-1");
  const [selectedLeaf, setSelectedLeaf] = useState<VariationNode | null>(null);

  useEffect(() => {
    setDraft(item);
    setSelectedIndex("-1");
    setSelectedLeaf(null);
    setChildVariations([]);
    if (open && item.is_variation && item.product_id) {
      adminProductApi.initialVariation(item.product_id).then((res) => {
        setVariations((res.data || []) as unknown as VariationNode[]);
      });
    }
  }, [open, item]);

  if (!open) return null;

  const toggleTax = (id: number) => {
    setDraft((d) => ({
      ...d,
      tax_id: d.tax_id.includes(id) ? d.tax_id.filter((t) => t !== id) : [...d.tax_id, id],
    }));
  };

  const handleVariationSelect = async (index: string) => {
    setSelectedIndex(index);
    if (index === "-1") {
      setSelectedLeaf(null);
      setChildVariations([]);
      return;
    }
    const selected = variations[Number(index)];
    if (selected.sku) {
      setSelectedLeaf(selected);
      const names = await adminProductApi.variationAncestors(selected.id).catch(() => ({ data: selected.product_attribute_option_name || "" }));
      setDraft((d) => ({
        ...d,
        variation_id: selected.id,
        sku: selected.sku || d.sku,
        variation_names: String(names.data || ""),
      }));
      setChildVariations([]);
    } else {
      setSelectedLeaf(null);
      const res = await adminProductApi.childrenVariation(selected.id);
      setChildVariations((res.data || []) as unknown as VariationNode[]);
    }
  };

  const handleChildSelect = async (index: string) => {
    if (index === "-1") return;
    const selected = childVariations[Number(index)];
    setSelectedLeaf(selected);
    const names = await adminProductApi.variationAncestors(selected.id).catch(() => ({ data: selected.product_attribute_option_name || "" }));
    setDraft((d) => ({
      ...d,
      variation_id: selected.id,
      sku: selected.sku || d.sku,
      variation_names: String(names.data || ""),
    }));
  };

  const canSave = !draft.is_variation || !!selectedLeaf?.sku || !!draft.variation_id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-bold">{draft.name}</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <Label className="mb-2 block text-sm">Vergiler</Label>
            <div className="flex flex-wrap gap-2">
              {taxes.map((t) => (
                <label key={t.id} className="flex items-center gap-2 text-sm border rounded-lg px-3 py-2">
                  <input type="checkbox" checked={draft.tax_id.includes(t.id)} onChange={() => toggleTax(t.id)} />
                  {t.name}
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1 block text-sm">Miktar *</Label>
              <Input type="number" min={1} value={draft.quantity} onChange={(e) => setDraft({ ...draft, quantity: Number(e.target.value) })} />
            </div>
            <div>
              <Label className="mb-1 block text-sm">Birim Maliyet *</Label>
              <Input type="number" min={0} step="0.01" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
            </div>
            <div>
              <Label className="mb-1 block text-sm">İndirim</Label>
              <Input type="number" min={0} step="0.01" value={draft.discount} onChange={(e) => setDraft({ ...draft, discount: Number(e.target.value) })} />
            </div>
          </div>
          {draft.is_variation && (
            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <Label className="mb-1 block text-sm">Varyasyon *</Label>
                <select value={selectedIndex} onChange={(e) => handleVariationSelect(e.target.value)} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                  <option value="-1">Seçin</option>
                  {variations.map((v, i) => (
                    <option key={v.id} value={i}>{v.product_attribute_option_name || v.product_attribute_name || `#${v.id}`}</option>
                  ))}
                </select>
              </div>
              {childVariations.length > 0 && (
                <div>
                  <Label className="mb-1 block text-sm">Alt Varyasyon *</Label>
                  <select onChange={(e) => handleChildSelect(e.target.value)} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                    <option value="-1">Seçin</option>
                    {childVariations.map((v, i) => (
                      <option key={v.id} value={i}>{v.product_attribute_option_name || `#${v.id}`}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-3 border-t border-border px-5 py-4">
          <Button type="button" disabled={!canSave} onClick={() => onSubmit(draft)}>Kaydet</Button>
          <Button type="button" variant="outline" onClick={onClose}>Kapat</Button>
        </div>
      </div>
    </div>
  );
}

export function usePurchaseTotals(lines: PurchaseLineItem[]) {
  return {
    subtotal: lines.reduce((s, i) => s + Number(i.subtotal), 0),
    totalTax: lines.reduce((s, i) => s + Number(i.total_tax), 0),
    totalDiscount: lines.reduce((s, i) => s + Number(i.total_discount), 0),
    totalPrice: lines.reduce((s, i) => s + Number(i.total), 0),
    totalQuantity: lines.reduce((s, i) => s + Number(i.quantity), 0),
  };
}

export { buildLineItem, recalcLineQuantity, taxRateById } from "@/lib/purchase-utils";
