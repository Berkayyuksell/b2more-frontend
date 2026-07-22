"use client";

import { useEffect } from "react";
import { prefetchImages } from "@/lib/image-cache";

/** Batch-warm image cache when a list of paths/URLs changes. */
export function usePrefetchImages(
  inputs: (string | null | undefined)[],
  enabled = true,
) {
  const key = enabled ? inputs.filter(Boolean).join("\0") : "";

  useEffect(() => {
    if (!enabled || !key) return;
    prefetchImages(key.split("\0"));
  }, [key, enabled]);
}
