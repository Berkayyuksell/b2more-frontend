"use client";

import { useEffect, useState } from "react";
import { productApi } from "@/lib/services";
import { cn } from "@/lib/utils";
import type { ProductVariation } from "@/types";

interface VariationPickerProps {
  variations: ProductVariation[];
  onFinalChange: (variation: ProductVariation | null) => void;
  /** Hide attribute row when only one option (auto-selected), like Vue */
  hideSingleOption?: boolean;
}

export function VariationPicker({
  variations,
  onFinalChange,
  hideSingleOption = true,
}: VariationPickerProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [childVariations, setChildVariations] = useState<ProductVariation[]>([]);
  const [loadingChildren, setLoadingChildren] = useState(false);

  const attributeName = variations[0]?.product_attribute_name || "Seçenek";
  const hideRow = hideSingleOption && variations.length === 1;

  const selectVariation = async (variation: ProductVariation) => {
    setSelectedId(variation.id);
    setChildVariations([]);

    if (variation.sku) {
      onFinalChange(variation);
    } else {
      onFinalChange(null);
    }

    setLoadingChildren(true);
    try {
      const res = await productApi.childrenVariation(variation.id);
      const children = res.data || [];
      setChildVariations(children);
      if (children.length === 0 && !variation.sku) {
        onFinalChange(null);
      }
    } catch {
      if (!variation.sku) onFinalChange(null);
    } finally {
      setLoadingChildren(false);
    }
  };

  useEffect(() => {
    if (variations.length === 1) {
      selectVariation(variations[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variations]);

  if (variations.length === 0) return null;

  return (
    <div className="space-y-4">
      {!hideRow && (
        <div>
          <p className="text-sm font-semibold mb-2">{attributeName}</p>
          <div className="flex flex-wrap gap-2">
            {variations.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVariation(v)}
                disabled={v.stock <= 0 && !!v.sku}
                className={cn(
                  "px-4 py-2 rounded-full border text-sm font-medium transition-colors",
                  selectedId === v.id
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface hover:border-primary/30",
                  v.stock <= 0 && !!v.sku && "opacity-40 cursor-not-allowed",
                )}
              >
                {v.product_attribute_option_name}
              </button>
            ))}
          </div>
        </div>
      )}

      {loadingChildren && (
        <p className="text-xs text-muted">Seçenekler yükleniyor...</p>
      )}

      {childVariations.length > 0 && (
        <VariationPicker
          variations={childVariations}
          onFinalChange={onFinalChange}
          hideSingleOption={hideSingleOption}
        />
      )}
    </div>
  );
}
