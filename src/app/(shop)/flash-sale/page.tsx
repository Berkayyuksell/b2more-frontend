"use client";

import { productApi } from "@/lib/services";
import { ProductCollectionPage } from "@/components/product/product-collection-page";

export default function FlashSalePage() {
  return <ProductCollectionPage title="Flash Sale" fetchFn={productApi.flashSale} />;
}
