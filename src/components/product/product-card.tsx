"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/use-cart";
import { useWishlistToggle } from "@/hooks/use-wishlist-toggle";
import { CachedImage } from "@/components/ui/cached-image";
import { getApiErrorMessage } from "@/lib/api";
import { prefetchProductDetail } from "@/lib/product-cache";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  onWishlistToggle?: (productId: number, wishlist: boolean) => void;
}

export function ProductCard({ product, onWishlistToggle }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toggleWishlist } = useWishlistToggle();
  const [inWishlist, setInWishlist] = useState(!!product.wishlist);

  useEffect(() => {
    setInWishlist(!!product.wishlist);
  }, [product.id, product.wishlist]);

  const prefetchDetail = () => prefetchProductDetail(product.slug);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.is_soon || product.stock <= 0) return;
    try {
      await addToCart({
        product_id: product.id,
        variation_id: product.variations?.[0]?.id || 0,
        quantity: 1,
        price: product.variations?.[0]?.price || 0,
      });
    } catch {
      // handled in hook
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const next = await toggleWishlist(product.id, inWishlist);
      if (next === null) return;
      setInWishlist(next);
      onWishlistToggle?.(product.id, next);
      toast.success(next ? "İstek listesine eklendi" : "İstek listesinden çıkarıldı");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="group relative rounded-xl border border-border bg-white p-2 transition-shadow hover:shadow-md">
      {product.is_soon && (
        <span className="absolute top-4 left-4 z-10 rounded bg-heading px-2 py-0.5 text-xs font-semibold text-white">
          Yakında
        </span>
      )}
      <button
        onClick={handleWishlist}
        className={`absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition-colors ${
          inWishlist ? "text-primary" : "text-muted hover:text-primary"
        }`}
      >
        <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
      </button>

      {!product.is_soon && product.stock > 0 && (
        <button
          onClick={handleQuickAdd}
          className="absolute bottom-16 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white opacity-0 shadow-sm transition-all group-hover:opacity-100 hover:scale-110"
        >
          <ShoppingBag className="h-4 w-4" />
        </button>
      )}

      <Link
        href={`/product/${product.slug}`}
        className="block overflow-hidden rounded-lg"
        onMouseEnter={prefetchDetail}
        onFocus={prefetchDetail}
      >
        <CachedImage
          path={product.cover}
          alt={product.name}
          width={300}
          height={300}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="p-2 pt-3">
        <Link
          href={`/product/${product.slug}`}
          onMouseEnter={prefetchDetail}
          onFocus={prefetchDetail}
        >
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          {product.is_offer ? (
            <>
              <span className="text-lg font-bold">{product.discounted_price}</span>
              <del className="text-sm text-danger">{product.currency_price}</del>
            </>
          ) : (
            <span className="text-lg font-bold">{product.currency_price}</span>
          )}
        </div>
      </div>
    </div>
  );
}
