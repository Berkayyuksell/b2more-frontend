"use client";

import { productApi } from "@/lib/services";
import { ProductCollectionPage } from "@/components/product/product-collection-page";

export default function OffersPage() {
  return <ProductCollectionPage title="Kampanyalar" fetchFn={productApi.offers} />;
}
