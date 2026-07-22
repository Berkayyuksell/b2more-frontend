import { productApi } from "@/lib/services";
import type { ProductDetail, ProductVariation } from "@/types";

const PRODUCT_TTL_MS = 5 * 60 * 1000;
const VARIATION_TTL_MS = 5 * 60 * 1000;

type CacheEntry<T> = { data: T; ts: number };

const productCache = new Map<string, CacheEntry<ProductDetail>>();
const variationCache = new Map<number, CacheEntry<ProductVariation[]>>();
const productInflight = new Map<string, Promise<ProductDetail>>();
const variationInflight = new Map<number, Promise<ProductVariation[]>>();

export function normalizeProductDetail(raw: ProductDetail): ProductDetail {
  return {
    ...raw,
    description: raw.description || raw.details || "",
  };
}

function isFresh<T>(entry: CacheEntry<T>, ttl: number) {
  return Date.now() - entry.ts < ttl;
}

export function getCachedProduct(slug: string): ProductDetail | null {
  const entry = productCache.get(slug);
  if (!entry || !isFresh(entry, PRODUCT_TTL_MS)) {
    productCache.delete(slug);
    return null;
  }
  return entry.data;
}

export function getCachedVariations(productId: number): ProductVariation[] | null {
  const entry = variationCache.get(productId);
  if (!entry || !isFresh(entry, VARIATION_TTL_MS)) {
    variationCache.delete(productId);
    return null;
  }
  return entry.data;
}

export async function fetchProductDetail(slug: string): Promise<ProductDetail> {
  const cached = getCachedProduct(slug);
  if (cached) return cached;

  const existing = productInflight.get(slug);
  if (existing) return existing;

  const promise = productApi
    .show(slug)
    .then((res) => {
      const data = normalizeProductDetail(res.data);
      productCache.set(slug, { data, ts: Date.now() });
      productInflight.delete(slug);
      return data;
    })
    .catch((err) => {
      productInflight.delete(slug);
      throw err;
    });

  productInflight.set(slug, promise);
  return promise;
}

export async function fetchProductVariations(productId: number): Promise<ProductVariation[]> {
  const cached = getCachedVariations(productId);
  if (cached) return cached;

  const existing = variationInflight.get(productId);
  if (existing) return existing;

  const promise = productApi
    .initialVariation(productId)
    .then((res) => {
      const data = res.data || [];
      variationCache.set(productId, { data, ts: Date.now() });
      variationInflight.delete(productId);
      return data;
    })
    .catch((err) => {
      variationInflight.delete(productId);
      throw err;
    });

  variationInflight.set(productId, promise);
  return promise;
}

export function prefetchProductDetail(slug: string) {
  void fetchProductDetail(slug)
    .then((product) => {
      if (product.id) prefetchProductVariations(product.id);
    })
    .catch(() => {});
}

export function prefetchProductVariations(productId: number) {
  void fetchProductVariations(productId).catch(() => {});
}
