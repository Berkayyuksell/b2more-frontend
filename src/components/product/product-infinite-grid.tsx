"use client";

import { useEffect, useRef } from "react";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton, ProductCardSkeleton } from "@/components/product/product-card-skeleton";
import { useInfiniteProducts } from "@/hooks/use-infinite-products";
import { Button } from "@/components/ui/button";
import type { PaginatedResponse, Product } from "@/types";

interface ProductInfiniteGridProps {
  fetchFn: (params: Record<string, unknown>) => Promise<PaginatedResponse<Product>>;
  params?: Record<string, unknown>;
  perPage?: number;
  skeletonCount?: number;
  title?: string;
  onWishlistToggle?: (productId: number, wishlist: boolean) => void;
  emptyMessage?: string;
}

export function ProductInfiniteGrid({
  fetchFn,
  params = {},
  perPage = 12,
  skeletonCount = 8,
  title,
  onWishlistToggle,
  emptyMessage = "Ürün bulunamadı.",
}: ProductInfiniteGridProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const {
    products, loading, loadingMore, error, total, hasMore, loadMore, reload,
  } = useInfiniteProducts(fetchFn, { perPage, extraParams: params });

  const loadingMoreRef = useRef(loadingMore);

  useEffect(() => {
    loadingMoreRef.current = loadingMore;
  }, [loadingMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingMoreRef.current) {
          loadMore();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  if (loading) {
    return (
      <div>
        {title && (
          <div className="flex items-end gap-3 mb-8">
            <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          </div>
        )}
        <ProductGridSkeleton count={skeletonCount} />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {title && <h1 className="text-2xl md:text-3xl font-bold mb-8">{title}</h1>}
        <div className="text-center py-12">
          <p className="text-danger mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={reload}>Tekrar Dene</Button>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div>
        {title && <h1 className="text-2xl md:text-3xl font-bold mb-8">{title}</h1>}
        <p className="text-center text-muted py-16">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {title && (
        <div className="flex items-end gap-3 mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          <span className="text-muted text-sm mb-1">({total} ürün)</span>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onWishlistToggle={onWishlistToggle}
          />
        ))}
        {loadingMore && Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton key={`more-${i}`} />
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-8">
          {loadingMore ? (
            <span className="text-sm text-muted">Daha fazla yükleniyor...</span>
          ) : (
            <Button variant="outline" size="sm" onClick={loadMore}>
              Daha Fazla Yükle
            </Button>
          )}
        </div>
      )}
    </>
  );
}
