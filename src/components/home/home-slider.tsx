"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { contentApi } from "@/lib/services";
import { CachedImage } from "@/components/ui/cached-image";
import { usePrefetchImages } from "@/hooks/use-prefetch-images";
import { useLanguageStore } from "@/store/language-store";
import type { Slider } from "@/types";

function getSliderHref(slide: Slider): string | null {
  const link = slide.link?.trim();
  if (link) return link;

  const slug = slide.category?.slug?.trim();
  if (slug) return `/product?category=${encodeURIComponent(slug)}`;

  return null;
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function SliderSlideContent({
  slide,
  priority,
}: {
  slide: Slider;
  priority?: boolean;
}) {
  const image = (
    <CachedImage
      path={slide.image}
      alt={slide.title || "banner"}
      width={1126}
      height={400}
      sizes="100vw"
      priority={priority}
      className="w-full h-auto object-cover"
    />
  );

  const href = getSliderHref(slide);
  if (!href) return image;

  if (isExternalHref(href)) {
    return (
      <a href={href} className="block" target="_blank" rel="noopener noreferrer">
        {image}
      </a>
    );
  }

  return (
    <Link href={href} className="block">
      {image}
    </Link>
  );
}

export function HomeSlider() {
  const locale = useLanguageStore((s) => s.currentLanguageCode);
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    contentApi
      .sliders()
      .then((res) => setSliders(res.data || []))
      .catch(() => setSliders([]))
      .finally(() => setLoading(false));
  }, [locale]);

  usePrefetchImages(sliders.map((s) => s.image));

  if (loading) {
    return (
      <section className="mb-10 container">
        <div className="aspect-[1126/400] w-full bg-surface animate-pulse rounded-lg" />
      </section>
    );
  }

  if (sliders.length === 0) return null;

  return (
    <section className="mb-10 container">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 2500 }}
        loop={sliders.length > 1}
        className="w-full rounded-lg overflow-hidden banner-swiper"
      >
        {sliders.map((slide) => (
          <SwiperSlide key={slide.id}>
            <SliderSlideContent slide={slide} priority={slide.id === sliders[0]?.id} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
