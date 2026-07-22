import { getImageUrl } from "@/lib/utils";

/** In-memory set of URLs warmed via Image() preload (session-scoped). */
const preloaded = new Set<string>();
const inflight = new Map<string, Promise<void>>();

const CACHE_NAME = "b2more-images-v1";
const PERSISTENT_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function resolveImageSrc(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return getImageUrl(null);
  if (
    pathOrUrl.startsWith("http") ||
    pathOrUrl.startsWith("blob:") ||
    pathOrUrl.startsWith("data:")
  ) {
    return pathOrUrl;
  }
  return getImageUrl(pathOrUrl);
}

export function isLocalStaticImage(src: string): boolean {
  return (
    src.startsWith("/placeholder") ||
    src.endsWith(".svg") ||
    (src.startsWith("/") && !src.startsWith("//") && !src.startsWith("/_next"))
  );
}

/** Preload into browser image cache + best-effort Cache Storage persistence. */
export function prefetchImage(input: string): Promise<void> {
  const url = resolveImageSrc(input);
  if (!url || typeof window === "undefined") return Promise.resolve();
  if (preloaded.has(url)) return Promise.resolve();

  const existing = inflight.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      preloaded.add(url);
      inflight.delete(url);
      void persistImageToCacheStorage(url);
      resolve();
    };
    img.onerror = () => {
      inflight.delete(url);
      resolve();
    };
    img.src = url;
  });

  inflight.set(url, promise);
  return promise;
}

export function prefetchImages(inputs: (string | null | undefined)[]): void {
  inputs.forEach((input) => {
    if (input) void prefetchImage(input);
  });
}

export function isImagePreloaded(input: string): boolean {
  return preloaded.has(resolveImageSrc(input));
}

export function clearImagePrefetchCache(): void {
  preloaded.clear();
  inflight.clear();
}

async function persistImageToCacheStorage(url: string): Promise<void> {
  if (typeof caches === "undefined" || isLocalStaticImage(url)) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(url);
    if (cached) {
      const date = cached.headers.get("date");
      if (date && Date.now() - new Date(date).getTime() < PERSISTENT_CACHE_MAX_AGE_MS) {
        return;
      }
    }
    const response = await fetch(url, { mode: "cors", credentials: "omit" });
    if (response.ok) {
      await cache.put(url, response);
    }
  } catch {
    // CORS or network — browser HTTP cache still helps via Image() preload
  }
}

/** Read from Cache Storage when available (optional fast path). */
export async function getCachedBlobUrl(input: string): Promise<string | null> {
  const url = resolveImageSrc(input);
  if (typeof caches === "undefined" || isLocalStaticImage(url)) return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(url);
    if (!response) return null;
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
