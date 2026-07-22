"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { contentApi, productApi } from "@/lib/services";
import { HomeSlider } from "@/components/home/home-slider";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { CachedImage } from "@/components/ui/cached-image";
import { usePrefetchImages } from "@/hooks/use-prefetch-images";
import type { Promotion, Brand, Benefit, Product } from "@/types";
import { useTranslation } from "@/hooks/use-translation";

function useProductPreview(
  fetchFn: (params: Record<string, unknown>) => Promise<{ data?: Product[] }>,
) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchFn({ paginate: 0, rand: 8 })
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { products, loading };
}

export default function HomePage() {
  const { t } = useTranslation();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [promotionsLoading, setPromotionsLoading] = useState(true);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [benefitsLoading, setBenefitsLoading] = useState(true);

  const popular = useProductPreview(productApi.popular);
  const flashSale = useProductPreview(productApi.flashSale);

  useEffect(() => {
    contentApi.promotions()
      .then((res) => setPromotions(res.data || []))
      .finally(() => setPromotionsLoading(false));
  }, []);

  useEffect(() => {
    contentApi.brands()
      .then((res) => setBrands(res.data || []))
      .finally(() => setBrandsLoading(false));
  }, []);

  useEffect(() => {
    contentApi.benefits()
      .then((res) => setBenefits(res.data || []))
      .finally(() => setBenefitsLoading(false));
  }, []);

  usePrefetchImages(promotions.map((p) => p.image));
  usePrefetchImages(brands.map((b) => b.image));
  usePrefetchImages(popular.products.map((p) => p.cover));
  usePrefetchImages(flashSale.products.map((p) => p.cover));

  return (
    <div>
      <HomeSlider />

      {promotionsLoading ? (
        <section className="container mb-12">
          <div className="h-8 w-40 bg-surface rounded animate-pulse mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] rounded-xl bg-surface animate-pulse" />
            ))}
          </div>
        </section>
      ) : promotions.length > 0 && (
        <section className="container mb-12">
          <h2 className="text-2xl font-bold mb-6">{t("menu.promotions")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {promotions.map((promo) => (
              <Link
                key={promo.id}
                href={`/promotion/${promo.slug}`}
                className="group overflow-hidden rounded-xl border border-border hover:shadow-md transition-shadow"
              >
                <CachedImage
                  path={promo.image}
                  alt={promo.name}
                  width={300}
                  height={200}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105"
                />
                <p className="p-3 text-sm font-semibold">{promo.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ProductPreviewSection
        title={t("label.most_popular")}
        href="/most-popular"
        products={popular.products}
        loading={popular.loading}
      />

      <ProductPreviewSection
        title={t("label.flash_sale")}
        href="/flash-sale"
        products={flashSale.products}
        loading={flashSale.loading}
      />

      {brandsLoading ? (
        <section className="container mb-12">
          <div className="h-8 w-32 bg-surface rounded animate-pulse mb-6" />
          <div className="flex gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 w-24 rounded-xl bg-surface animate-pulse flex-shrink-0" />
            ))}
          </div>
        </section>
      ) : brands.length > 0 && (
        <section className="container mb-12">
          <h2 className="text-2xl font-bold mb-6">{t("menu.product_brands")}</h2>
          <div className="flex gap-6 overflow-x-auto pb-2">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/product?brand=${brand.slug}`}
                className="flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-primary/30 transition-colors"
              >
                <CachedImage
                  path={brand.image}
                  alt={brand.name}
                  width={80}
                  height={80}
                  sizes="80px"
                  className="h-16 w-16 object-contain"
                />
                <span className="text-xs font-medium">{brand.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {benefitsLoading ? (
        <section className="bg-surface py-12 mb-0">
          <div className="container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="h-12 w-12 rounded bg-white/60" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/60 rounded w-3/4" />
                  <div className="h-3 bg-white/60 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : benefits.length > 0 && (
        <section className="bg-surface py-12 mb-0">
          <div className="container">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit) => (
                <div key={benefit.id} className="flex items-start gap-4">
                  <CachedImage
                    path={benefit.image}
                    alt={benefit.title}
                    width={48}
                    height={48}
                    sizes="48px"
                    className="h-12 w-12 object-contain"
                  />
                  <div>
                    <h3 className="font-semibold mb-1">{benefit.title}</h3>
                    <p className="text-sm text-muted">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ProductPreviewSection({
  title,
  href,
  products,
  loading,
}: {
  title: string;
  href: string;
  products: Product[];
  loading: boolean;
}) {
  const { t } = useTranslation();
  if (!loading && products.length === 0) return null;

  return (
    <section className="container mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        {!loading && products.length >= 8 && (
          <Link href={href} className="text-sm text-primary font-medium hover:underline">
            {t("label.show_more")}
          </Link>
        )}
      </div>
      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
