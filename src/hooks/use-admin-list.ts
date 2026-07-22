"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PaginatedResponse } from "@/types";
import { buildQuery } from "@/lib/admin-enums";
import { getApiErrorMessage } from "@/lib/api";

interface UseAdminListOptions<T> {
  fetchFn: (params: Record<string, unknown>) => Promise<PaginatedResponse<T>>;
  defaultParams?: Record<string, unknown>;
  perPage?: number;
  /** Backend sort query key — OrderService uses `order_by`, most others use `order_type` */
  sortKey?: "order_by" | "order_type";
}

export function useAdminList<T>({
  fetchFn,
  defaultParams = {},
  perPage = 10,
  sortKey = "order_type",
}: UseAdminListOptions<T>) {
  const fetchFnRef = useRef(fetchFn);
  const defaultParamsRef = useRef(defaultParams);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  useEffect(() => {
    defaultParamsRef.current = defaultParams;
  }, [defaultParams]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<Record<string, unknown>>(defaultParams);
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = buildQuery({
        paginate: 1,
        page,
        per_page: perPage,
        order_column: "id",
        [sortKey]: "desc",
        ...filters,
      });
      const res = await fetchFnRef.current(params);
      setItems(res.data || []);
      setLastPage(res.meta?.last_page || 1);
      setTotal(res.meta?.total || 0);
    } catch (err) {
      setError(getApiErrorMessage(err));
      setItems([]);
      setLastPage(1);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, sortKey, filters]);

  useEffect(() => {
    load();
  }, [load]);

  const search = () => {
    setPage(1);
    load();
  };

  const clearFilters = () => {
    setFilters(defaultParamsRef.current);
    setPage(1);
  };

  return {
    loading,
    error,
    items,
    page,
    setPage,
    lastPage,
    total,
    filters,
    setFilters,
    showFilters,
    setShowFilters,
    search,
    clearFilters,
    reload: load,
  };
}
