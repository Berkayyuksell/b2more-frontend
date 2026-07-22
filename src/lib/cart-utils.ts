import type { ProductDetail, ProductVariation } from "@/types";

export interface AddToCartPayload {
  name: string;
  product_id: number;
  image: string;
  variation_names: string;
  variation_id: number | null;
  sku: string;
  stock: number;
  taxes: unknown;
  shipping: unknown;
  quantity: number;
  discount: number;
  price: number;
  old_price: number;
  total_price: number;
  limit_status: boolean;
}

export function buildAddToCartPayload(
  product: ProductDetail,
  options: {
    quantity: number;
    variation?: ProductVariation | null;
    variationNames?: string;
  },
): AddToCartPayload {
  const variation = options.variation;
  const price = variation?.price ?? product.price;
  const oldPrice = variation?.old_price ?? product.old_price;
  const stock = variation?.stock ?? product.stock;

  return {
    name: product.name,
    product_id: product.id,
    image: product.image || product.cover,
    variation_names: options.variationNames || "",
    variation_id: variation?.id ?? null,
    sku: variation?.sku || product.sku,
    stock,
    taxes: product.taxes || [],
    shipping: product.shipping || {},
    quantity: options.quantity,
    discount: 0,
    price,
    old_price: oldPrice,
    total_price: price * options.quantity,
    limit_status: Boolean((product as ProductDetail & { limit_status?: boolean }).limit_status),
  };
}

export function isPurchasableVariation(variation: ProductVariation | null | undefined): variation is ProductVariation {
  return !!variation?.id && !!variation.sku;
}
