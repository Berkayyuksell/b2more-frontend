"use client";

import { useEffect, useState, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { productApi, categoryApi } from "@/lib/services";
import { ProductInfiniteGrid } from "@/components/product/product-infinite-grid";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import type { Category } from "@/types";

function ProductListContent() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  const category = searchParams.get("category") || "";
  const name = searchParams.get("name") || "";
  const brand = searchParams.get("brand") || "";

  const params = useMemo(() => {
    const p: Record<string, unknown> = {
      status: 5,
      sort_by: "order",
    };
    if (category) p.category = category;
    if (name) p.name = name;
    if (brand) p.brand = JSON.stringify([brand]);
    return p;
  }, [category, name, brand]);

  useEffect(() => {
    if (category) {
      setCategoriesLoading(true);
      categoryApi.ancestors(category)
        .then((res) => setCategories(res.data || []))
        .catch(() => setCategories([]))
        .finally(() => setCategoriesLoading(false));
    } else {
      setCategories([]);
    }
  }, [category]);

  return (
    <section className="container py-8">
      {categoriesLoading ? (
        <div className="h-5 w-48 bg-surface rounded animate-pulse mb-4" />
      ) : categories.length > 0 && (
        <nav className="flex items-center gap-2 text-sm text-muted mb-4">
          <span>Ürünler</span>
          {categories.map((cat) => (
            <span key={cat.id}>
              / <span className="text-heading">{cat.name}</span>
            </span>
          ))}
        </nav>
      )}

      <ProductInfiniteGrid
        key={JSON.stringify(params)}
        title={name ? `"${name}" arama sonuçları` : "Tüm Ürünler"}
        fetchFn={productApi.categoryWise}
        params={params}
        perPage={12}
        skeletonCount={12}
      />
    </section>
  );
}

export default function ProductListPage() {
  return (
    <Suspense fallback={
      <section className="container py-8">
        <div className="h-9 w-48 bg-surface rounded animate-pulse mb-8" />
        <ProductGridSkeleton count={12} />
      </section>
    }>
      <ProductListContent />
    </Suspense>
  );
}
