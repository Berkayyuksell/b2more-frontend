"use client";

import { useParams } from "next/navigation";
import { contentApi } from "@/lib/services";
import { ProductCollectionPage } from "@/components/product/product-collection-page";

export default function PromotionPage() {
  const params = useParams();
  const slug = params.slug as string;

  return (
    <ProductCollectionPage
      title="Promosyon Ürünleri"
      fetchFn={(p) => contentApi.promotionProducts(slug, p)}
    />
  );
}
