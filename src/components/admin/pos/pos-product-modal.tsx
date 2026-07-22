"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { adminPosApi, adminProductApi } from "@/lib/admin-api";
import { usePosCartStore } from "@/store/pos-cart-store";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageLoader } from "@/components/ui/spinner";
import { currencyFormat } from "@/lib/currency";

interface VariationNode {
  id: number;
  sku?: string;
  stock?: number;
  price?: number;
  old_price?: number;
  product_attribute_option_name?: string;
}

interface Props {
  productId: number;
  open: boolean;
  onClose: () => void;
  decimals: number;
  symbol: string;
  position: number;
}

export function PosProductModal({ productId, open, onClose, decimals, symbol, position }: Props) {
  const addItem = usePosCartStore((s) => s.addItem);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<Record<string, unknown> | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [variations, setVariations] = useState<VariationNode[]>([]);
  const [childVariations, setChildVariations] = useState<VariationNode[]>([]);
  const [selectedLeaf, setSelectedLeaf] = useState<VariationNode | null>(null);
  const [variationNames, setVariationNames] = useState("");

  const price = selectedLeaf?.price ?? Number(product?.price ?? 0);
  const oldPrice = selectedLeaf?.old_price ?? Number(product?.old_price ?? 0);
  const stock = selectedLeaf?.stock ?? Number(product?.stock ?? 0);
  const hasVariations = variations.length > 0;
  const canAdd = stock > 0 && (!hasVariations || !!selectedLeaf?.sku);

  useEffect(() => {
    if (!open || !productId) return;
    setLoading(true);
    setSelectedLeaf(null);
    setChildVariations([]);
    setVariationNames("");
    setQuantity(1);

    Promise.all([
      adminPosApi.posProduct(productId),
      adminProductApi.initialVariation(productId),
    ])
      .then(([prodRes, varRes]) => {
        setProduct(prodRes.data);
        setVariations((varRes.data || []) as unknown as VariationNode[]);
      })
      .catch(() => toast.error("Ürün yüklenemedi"))
      .finally(() => setLoading(false));
  }, [open, productId]);

  const handleVariation = async (index: string) => {
    if (index === "-1") {
      setSelectedLeaf(null);
      setChildVariations([]);
      return;
    }
    const selected = variations[Number(index)];
    if (selected.sku) {
      setSelectedLeaf(selected);
      const names = await adminProductApi.variationAncestors(selected.id).catch(() => ({ data: "" }));
      setVariationNames(String(names.data || selected.product_attribute_option_name || ""));
      setChildVariations([]);
    } else {
      setSelectedLeaf(null);
      const res = await adminProductApi.childrenVariation(selected.id);
      setChildVariations((res.data || []) as unknown as VariationNode[]);
    }
  };

  const handleChild = async (index: string) => {
    if (index === "-1") return;
    const selected = childVariations[Number(index)];
    setSelectedLeaf(selected);
    const names = await adminProductApi.variationAncestors(selected.id).catch(() => ({ data: "" }));
    setVariationNames(String(names.data || selected.product_attribute_option_name || ""));
  };

  const handleAdd = () => {
    if (!product || !canAdd) return;
    try {
      addItem({
        name: String(product.name),
        product_id: Number(product.id),
        image: String(product.image || ""),
        variation_names: variationNames,
        variation_id: selectedLeaf?.id ?? null,
        sku: String(selectedLeaf?.sku || product.sku),
        stock,
        taxes: (product.taxes as Record<string, unknown>[]) || [],
        quantity,
        discount: 0,
        price: Number(price),
        old_price: Number(oldPrice),
        total_price: Number(price) * quantity,
      });
      toast.success("Sepete eklendi");
      onClose();
    } catch (err) {
      if (err instanceof Error && err.message === "stockOut") {
        toast.error("Stok yetersiz");
      } else {
        toast.error(getApiErrorMessage(err));
      }
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="font-bold">Ürün Detayı</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        {loading || !product ? (
          <div className="p-8"><PageLoader /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-surface">
              <Image src={getImageUrl(String(product.image))} alt="" fill className="object-cover" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-3">{String(product.name)}</h2>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold">{currencyFormat(price, decimals, symbol, position)}</span>
                {Number(oldPrice) > Number(price) && (
                  <del className="text-lg text-danger">{currencyFormat(oldPrice, decimals, symbol, position)}</del>
                )}
              </div>

              {hasVariations && (
                <div className="space-y-3 mb-4">
                  <div>
                    <Label className="mb-1 block text-sm">Varyasyon</Label>
                    <select onChange={(e) => handleVariation(e.target.value)} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                      <option value="-1">Seçin</option>
                      {variations.map((v, i) => (
                        <option key={v.id} value={i}>{v.product_attribute_option_name || `#${v.id}`}</option>
                      ))}
                    </select>
                  </div>
                  {childVariations.length > 0 && (
                    <div>
                      <Label className="mb-1 block text-sm">Alt Varyasyon</Label>
                      <select onChange={(e) => handleChild(e.target.value)} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                        <option value="-1">Seçin</option>
                        {childVariations.map((v, i) => (
                          <option key={v.id} value={i}>{v.product_attribute_option_name || `#${v.id}`}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <Label className="text-sm font-semibold">Miktar:</Label>
                <div className="flex items-center gap-2 bg-surface rounded-full px-2 py-1">
                  <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                    <Minus className="h-4 w-4" />
                  </button>
                  <Input type="number" min={1} max={stock} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(stock, Number(e.target.value))))} className="w-14 h-8 text-center border-0 bg-transparent" />
                  <button type="button" onClick={() => setQuantity(Math.min(stock, quantity + 1))} disabled={quantity >= stock}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-sm text-muted">Stok: {stock}</span>
              </div>

              {quantity > 1 && (
                <p className="text-green-600 font-semibold mb-4">
                  Toplam: {currencyFormat(price * quantity, decimals, symbol, position)}
                </p>
              )}

              <Button onClick={handleAdd} disabled={!canAdd} className="w-full">
                <ShoppingBag className="h-4 w-4 mr-2" /> Sepete Ekle
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
