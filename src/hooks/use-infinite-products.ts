"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PaginatedResponse, Product } from "@/types";

interface UseInfiniteProductsOptions {
  perPage?: number;
  paginate?: number;
  extraParams?: Record<string, unknown>;
}

function mergeProducts(prev: Product[], incoming: Product[], append: boolean): Product[] {
  if (!append) return incoming;
  const seen = new Set(prev.map((p) => p.id));
  const merged = [...prev];
  for (const product of incoming) {
    if (!seen.has(product.id)) {
      seen.add(product.id);
      merged.push(product);
    }
  }
  return merged;
}

export function useInfiniteProducts(
  fetchFn: (params: Record<string, unknown>) => Promise<PaginatedResponse<Product>>,
  options: UseInfiniteProductsOptions = {},
) {
  const { perPage = 12, paginate = 1, extraParams = {} } = options;
  const paramsKey = JSON.stringify(extraParams);

  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFnRef = useRef(fetchFn);
  const extraParamsRef = useRef(extraParams);
  const inFlightPageRef = useRef<number | null>(null);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  useEffect(() => {
    extraParamsRef.current = extraParams;
  }, [extraParams]);

  const loadPage = useCallback(async (pageNum: number, append: boolean) => {
    if (inFlightPageRef.current === pageNum) return;
    inFlightPageRef.current = pageNum;

    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    try {
      const res = await fetchFnRef.current({
        paginate,
        page: pageNum,
        per_page: perPage,
        ...extraParamsRef.current,
      });
      const data = Array.isArray(res.data) ? res.data : [];
      setProducts((prev) => mergeProducts(prev, data, append));
      setLastPage(res.meta?.last_page || 1);
      setTotal(res.meta?.total || 0);
      setPage(pageNum);
    } catch {
      setError("Ürünler yüklenemedi");
      if (!append) setProducts([]);
    } finally {
      if (inFlightPageRef.current === pageNum) {
        inFlightPageRef.current = null;
      }
      setLoading(false);
      setLoadingMore(false);
    }
  }, [paginate, perPage]);

  useEffect(() => {
    inFlightPageRef.current = null;
    loadPage(1, false);
  }, [loadPage, paramsKey]);

  const hasMore = page < lastPage;

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || inFlightPageRef.current !== null) return;
    loadPage(page + 1, true);
  }, [loading, loadingMore, hasMore, page, loadPage]);

  const reload = useCallback(() => {
    inFlightPageRef.current = null;
    loadPage(1, false);
  }, [loadPage]);

  return { products, loading, loadingMore, error, total, hasMore, loadMore, reload };
}
