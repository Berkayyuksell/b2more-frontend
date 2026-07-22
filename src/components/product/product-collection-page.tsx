"use client";

import { ProductInfiniteGrid } from "@/components/product/product-infinite-grid";
import type { PaginatedResponse, Product } from "@/types";

interface ProductCollectionPageProps {
  title: string;
  fetchFn: (params: Record<string, unknown>) => Promise<PaginatedResponse<Product>>;
  perPage?: number;
}

export function ProductCollectionPage({ title, fetchFn, perPage = 12 }: ProductCollectionPageProps) {
  return (
    <section className="container py-8">
      <ProductInfiniteGrid
        fetchFn={fetchFn}
        perPage={perPage}
        skeletonCount={12}
        title={title}
      />
    </section>
  );
}
