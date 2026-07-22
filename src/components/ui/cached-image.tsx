"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useMemo } from "react";
import { isLocalStaticImage, prefetchImage, resolveImageSrc } from "@/lib/image-cache";

type CachedImageProps = Omit<ImageProps, "src"> & {
  /** Raw API/storage path — resolved via getImageUrl */
  path?: string | null;
  /** Fully resolved URL */
  src?: string;
  /** Preload into browser cache when mounted (default: true) */
  prefetch?: boolean;
};

export function CachedImage({
  path,
  src,
  prefetch = true,
  alt = "",
  priority,
  unoptimized,
  ...props
}: CachedImageProps) {
  const resolved = useMemo(
    () => (src != null ? resolveImageSrc(src) : resolveImageSrc(path)),
    [src, path],
  );
  const localStatic = isLocalStaticImage(resolved);

  useEffect(() => {
    if (!prefetch || priority) return;
    void prefetchImage(resolved);
  }, [resolved, prefetch, priority]);

  return (
    <Image
      src={resolved}
      alt={alt}
      priority={priority}
      unoptimized={unoptimized ?? localStatic}
      {...props}
    />
  );
}
