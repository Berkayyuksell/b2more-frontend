import { ACTIVITY, ASK, STATUS } from "@/lib/admin-enums";

export interface ProductFormData {
  name: string;
  sku: string;
  product_category_id: string;
  barcode_id: string;
  buying_price: string;
  selling_price: string;
  tax_id: number[];
  product_brand_id: string;
  status: number;
  can_purchasable: number;
  show_stock_out: number;
  refundable: number;
  maximum_purchase_quantity: string;
  low_stock_quantity_warning: string;
  unit_id: string;
  weight: string;
  tags: string;
  description: string;
}

function pickTaxIds(product: Record<string, unknown>): number[] {
  const taxField = product.tax_id ?? product.taxes;
  if (!Array.isArray(taxField)) return [];

  return taxField
    .map((item) => {
      if (typeof item === "number") return item;
      if (item && typeof item === "object") {
        const row = item as Record<string, unknown>;
        if (row.tax_id != null) return Number(row.tax_id);
        if (row.id != null) return Number(row.id);
      }
      return NaN;
    })
    .filter((id) => !Number.isNaN(id));
}

function pickTags(product: Record<string, unknown>): string {
  const tags = product.product_tags ?? product.tags;
  if (!Array.isArray(tags)) return "";
  return tags
    .map((tag) => {
      if (typeof tag === "string") return tag;
      if (tag && typeof tag === "object" && "name" in tag) return String((tag as { name: string }).name);
      return "";
    })
    .filter(Boolean)
    .join(", ");
}

export function mapProductToForm(product: Record<string, unknown>): ProductFormData {
  return {
    name: String(product.name || ""),
    sku: String(product.sku || ""),
    product_category_id: product.product_category_id != null ? String(product.product_category_id) : "",
    barcode_id: product.barcode_id != null ? String(product.barcode_id) : "",
    buying_price: String(product.flat_buying_price ?? product.buying_price ?? ""),
    selling_price: String(product.flat_selling_price ?? product.selling_price ?? ""),
    tax_id: pickTaxIds(product),
    product_brand_id: product.product_brand_id != null ? String(product.product_brand_id) : "",
    status: Number(product.status ?? STATUS.ACTIVE),
    can_purchasable: Number(product.can_purchasable ?? ASK.YES),
    show_stock_out: Number(product.show_stock_out ?? ACTIVITY.ENABLE),
    refundable: Number(product.refundable ?? ASK.NO),
    maximum_purchase_quantity: String(product.maximum_purchase_quantity ?? ""),
    low_stock_quantity_warning: String(product.low_stock_quantity_warning ?? ""),
    unit_id: product.unit_id != null ? String(product.unit_id) : "",
    weight: product.weight != null && product.weight !== "" ? String(product.weight) : "",
    tags: pickTags(product),
    description: product.description != null ? String(product.description) : "",
  };
}
