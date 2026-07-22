export interface PurchaseLineItem {
  mode: "add" | "edit";
  name: string;
  quantity: number;
  tax_id: number[];
  price: number;
  discount: number;
  variation_id: number;
  variation_names: string;
  product_id: number;
  is_variation: boolean;
  tax: number;
  total_tax: number;
  total_tax_rate: number;
  total_discount: number;
  subtotal: number;
  total: number;
  sku: string;
  item_id: number;
}

export function taxRateById(taxes: { id: number; tax_rate: number }[], id: number): number {
  return taxes.find((t) => t.id === id)?.tax_rate ?? 0;
}

export function buildLineItem(
  item: {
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
  },
  taxes: { id: number; tax_rate: number }[],
  oldQuantity = 0
): PurchaseLineItem {
  const qty = item.quantity + oldQuantity;
  let tax = 0;
  let total_tax_rate = 0;
  const totalDiscount = item.discount * qty;

  for (const id of item.tax_id) {
    const rate = taxRateById(taxes, id);
    tax += (item.price * rate) / 100;
    total_tax_rate += rate;
  }
  const total_tax = tax * qty;
  const subtotal = item.quantity * item.price;
  const total = subtotal + total_tax - item.discount * item.quantity;

  return {
    mode: item.mode,
    name: item.name,
    quantity: qty,
    tax_id: item.tax_id,
    price: +item.price,
    discount: item.discount,
    variation_id: item.variation_id,
    variation_names: item.variation_names,
    product_id: item.product_id,
    is_variation: item.is_variation,
    tax,
    total_tax,
    total_tax_rate,
    total_discount: totalDiscount,
    subtotal,
    total: +total.toFixed(2),
    sku: item.sku,
    item_id: item.is_variation ? item.variation_id : item.product_id,
  };
}

export function recalcLineQuantity(item: PurchaseLineItem): PurchaseLineItem {
  const tax = item.tax > 0 ? item.tax : 0;
  const total_tax = tax * item.quantity;
  const total_discount = item.discount * item.quantity;
  const subtotal = +(item.quantity * item.price).toFixed(2);
  const total = +(subtotal + total_tax - total_discount).toFixed(2);
  return { ...item, total_tax, total_discount, subtotal, total };
}

export function purchaseLinesFromEdit(products: Record<string, unknown>[]): PurchaseLineItem[] {
  return products.map((product) => {
    const tax_id: number[] = [];
    let total_tax_rate = 0;
    const taxes = (product.taxes as Record<string, unknown>[]) || [];
    for (const tax of taxes) {
      tax_id.push(Number(tax.tax_id));
      total_tax_rate += Number(tax.tax_rate);
    }
    const qty = Number(product.quantity);
    const discountPerUnit = Number(product.discount) > 0 ? Number(product.discount) / qty : 0;
    const taxPerUnit = Number(product.tax) > 0 ? Number(product.tax) / qty : 0;

    return {
      mode: "edit" as const,
      product_id: Number(product.product_id),
      item_id: Number(product.item_id),
      variation_names: String(product.variation_names || ""),
      sku: String(product.sku || ""),
      name: String(product.product_name || product.name || ""),
      price: Number(product.price),
      quantity: qty,
      discount: discountPerUnit,
      total_discount: Number(product.discount),
      tax: taxPerUnit,
      total_tax: Number(product.tax),
      total_tax_rate,
      tax_id,
      subtotal: Number(product.subtotal),
      total: Number(product.total),
      is_variation: !!product.product_variation,
      variation_id: product.product_variation ? Number(product.item_id) : 0,
    };
  });
}
