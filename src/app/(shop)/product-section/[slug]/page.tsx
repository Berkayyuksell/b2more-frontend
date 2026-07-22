"use client";

import { useParams } from "next/navigation";
import { productApi } from "@/lib/services";
import { ProductCollectionPage } from "@/components/product/product-collection-page";

export default function ProductSectionPage() {
  const params = useParams();
  const slug = params.slug as string;

  return (
    <ProductCollectionPage
      title="Ürün Bölümü"
      fetchFn={(p) => productApi.sectionProducts(slug, p)}
    />
  );
}
