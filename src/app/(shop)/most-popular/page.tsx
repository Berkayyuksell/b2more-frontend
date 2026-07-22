"use client";

import { productApi } from "@/lib/services";
import { ProductCollectionPage } from "@/components/product/product-collection-page";

export default function MostPopularPage() {
  return <ProductCollectionPage title="En Popüler" fetchFn={productApi.popular} />;
}
