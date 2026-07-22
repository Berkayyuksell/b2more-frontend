"use client";

import { useEffect, useState } from "react";
import { productApi } from "@/lib/services";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import type { Product } from "@/types";

export default function WishlistPage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);

  const load = () => {
    setLoading(true);
    productApi
      .wishlistProducts({
        paginate: 1,
        per_page: 32,
        page: 1,
        order_column: "id",
        order_type: "desc",
      })
      .then((res) => setProducts(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="container py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">İstek Listesi</h1>
      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <p className="text-center text-muted py-16">İstek listeniz boş.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onWishlistToggle={load} />
          ))}
        </div>
      )}
    </section>
  );
}
