"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Minus, Plus, Heart, ShoppingBag } from "lucide-react";
import { CachedImage } from "@/components/ui/cached-image";
import { usePrefetchImages } from "@/hooks/use-prefetch-images";
import { toast } from "sonner";
import { productApi } from "@/lib/services";
import {
  fetchProductDetail,
  fetchProductVariations,
  getCachedProduct,
  getCachedVariations,
} from "@/lib/product-cache";
import { prefetchImage } from "@/lib/image-cache";
import { useCart } from "@/hooks/use-cart";
import { useWishlistToggle } from "@/hooks/use-wishlist-toggle";
import { useSettingsStore } from "@/store/settings-store";
import { useAuthStore } from "@/store/auth-store";
import { ProductCard } from "@/components/product/product-card";
import { VariationPicker } from "@/components/product/variation-picker";
import { ProductDetailSkeleton } from "@/components/product/product-detail-skeleton";
import { Button } from "@/components/ui/button";
import {
  formatUserCurrencyAmount,
  getProductPriceDisplay,
  resolveUserCurrency,
} from "@/lib/user-currency";
import { getApiErrorMessage } from "@/lib/api";
import { buildAddToCartPayload, isPurchasableVariation } from "@/lib/cart-utils";
import type { ProductDetail, ProductVariation, Product } from "@/types";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { addToCart } = useCart();
  const { toggleWishlist } = useWishlistToggle();
  const setting = useSettingsStore((s) => s.setting);
  const user = useAuthStore((s) => s.user);

  const cachedProduct = getCachedProduct(slug);
  const cachedVariations = cachedProduct?.id ? getCachedVariations(cachedProduct.id) : null;

  const [loading, setLoading] = useState(!cachedProduct);
  const [product, setProduct] = useState<ProductDetail | null>(cachedProduct);
  const [variations, setVariations] = useState<ProductVariation[]>(cachedVariations ?? []);
  const [variationsLoading, setVariationsLoading] = useState(
    Boolean(cachedProduct?.id) && cachedVariations === null,
  );
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [related, setRelated] = useState<Product[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const cached = getCachedProduct(slug);
    if (cached) {
      setProduct(cached);
      setLoading(false);
      setActiveImage(0);
      const cachedVars = getCachedVariations(cached.id);
      if (cachedVars) {
        setVariations(cachedVars);
        setVariationsLoading(false);
      } else {
        setVariations([]);
        setVariationsLoading(true);
      }
    } else {
      setLoading(true);
      setProduct(null);
      setVariations([]);
      setVariationsLoading(true);
    }

    setSelectedVariation(null);
    setQuantity(1);
    setRelated([]);

    fetchProductDetail(slug)
      .then((p) => {
        if (cancelled) return;

        setProduct(p);
        setLoading(false);
        setActiveImage(0);

        const cover = p.images?.length ? p.images[0] : p.image || p.cover;
        if (cover) void prefetchImage(cover);

        const cachedVars = getCachedVariations(p.id);
        if (cachedVars) {
          setVariations(cachedVars);
          setVariationsLoading(false);
        } else {
          setVariationsLoading(true);
          fetchProductVariations(p.id)
            .then((data) => {
              if (!cancelled) setVariations(data);
            })
            .catch(() => {
              if (!cancelled) setVariations([]);
            })
            .finally(() => {
              if (!cancelled) setVariationsLoading(false);
            });
        }

        setRelatedLoading(true);
        productApi
          .related(slug)
          .then((rel) => {
            if (!cancelled) setRelated(rel.data || []);
          })
          .catch(() => {
            if (!cancelled) setRelated([]);
          })
          .finally(() => {
            if (!cancelled) setRelatedLoading(false);
          });
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    setQuantity(1);
  }, [selectedVariation?.id]);

  const imagePaths = product
    ? product.images?.length
      ? product.images
      : [product.image || product.cover]
    : [];
  usePrefetchImages(imagePaths, Boolean(product));

  if (loading || !product) return <ProductDetailSkeleton />;

  const currency = resolveUserCurrency(product, user, setting);
  const priceSource = selectedVariation ?? product;
  const { current: displayPrice, original: displayOldPrice } = getProductPriceDisplay(
    priceSource,
    product.is_offer,
    setting,
    currency,
  );
  const unitPrice = selectedVariation?.price ?? product.price;

  const hasVariations = variations.length > 0;
  const canPurchase =
    !variationsLoading && (!hasVariations || isPurchasableVariation(selectedVariation));

  const stock = canPurchase
    ? selectedVariation?.stock ?? product.stock
    : 0;
  const images = product.images?.length ? product.images : [product.image || product.cover];

  const handleAddToCart = async () => {
    if (hasVariations && !isPurchasableVariation(selectedVariation)) {
      toast.error("Lütfen tüm seçenekleri belirleyin");
      return;
    }

    try {
      let variationNames = "";
      if (selectedVariation) {
        const ancestorsRes = await productApi.variationAncestors(selectedVariation.id);
        variationNames = ancestorsRes.data || "";
      }

      await addToCart(
        buildAddToCartPayload(product, {
          quantity,
          variation: selectedVariation,
          variationNames,
        }),
      );
    } catch {
      // handled in useCart
    }
  };

  const handleWishlist = async () => {
    try {
      const next = await toggleWishlist(product.id, !!product.wishlist);
      if (next === null) return;
      setProduct({ ...product, wishlist: next });
      toast.success(next ? "İstek listesine eklendi" : "İstek listesinden çıkarıldı");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        <div>
          <div className="relative aspect-square rounded-xl overflow-hidden border border-border mb-3">
            <CachedImage
              path={images[activeImage]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 h-16 w-16 rounded-lg border-2 overflow-hidden ${
                    activeImage === i ? "border-primary" : "border-border"
                  }`}
                >
                  <CachedImage path={img} alt="" width={64} height={64} sizes="64px" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-4">{product.name}</h1>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-bold">{displayPrice}</span>
            {displayOldPrice && (
              <del className="text-lg text-danger font-semibold">{displayOldPrice}</del>
            )}
          </div>

          {variationsLoading && (
            <div className="mb-6 space-y-2">
              <div className="h-4 w-20 rounded bg-surface animate-pulse" />
              <div className="flex gap-2">
                <div className="h-9 w-24 rounded-full bg-surface animate-pulse" />
                <div className="h-9 w-24 rounded-full bg-surface animate-pulse" />
              </div>
            </div>
          )}

          {!variationsLoading && hasVariations && (
            <div className="mb-6">
              <VariationPicker
                key={product.id}
                variations={variations}
                onFinalChange={setSelectedVariation}
              />
            </div>
          )}

          {canPurchase && (
            <div className="flex items-center gap-4 mb-8">
              <span className="font-semibold">Adet:</span>
              <div className="flex items-center gap-2 bg-surface rounded-lg p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="h-8 w-8 flex items-center justify-center rounded hover:bg-border/50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                  disabled={quantity >= stock}
                  className="h-8 w-8 flex items-center justify-center rounded hover:bg-border/50 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {stock <= 0 && <span className="text-danger text-sm">Stokta yok</span>}
            </div>
          )}

          {canPurchase && quantity > 1 && (
            <p className="text-success font-semibold mb-4">
              Toplam: {formatUserCurrencyAmount(unitPrice * quantity, setting, currency)}
            </p>
          )}

          {!variationsLoading && (!hasVariations || selectedVariation) && (
            <div className="flex flex-wrap gap-3">
              {stock > 0 ? (
                <Button onClick={handleAddToCart} size="lg" className="gap-2">
                  <ShoppingBag className="h-5 w-5" />
                  Sepete Ekle
                </Button>
              ) : (
                <Button variant="outline" size="lg" disabled className="gap-2">
                  Stokta Yok
                </Button>
              )}
              <Button variant="outline" size="lg" onClick={handleWishlist} className="gap-2">
                <Heart className={`h-5 w-5 ${product.wishlist ? "fill-primary text-primary" : ""}`} />
                İstek Listesi
              </Button>
            </div>
          )}

          {product.description && (
            <div className="mt-10 border-t border-border pt-8">
              <h2 className="font-bold mb-3">Açıklama</h2>
              <div
                className="text-sm text-muted prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}
        </div>
      </div>

      {(relatedLoading || related.length > 0) && (
        <div>
          <h2 className="text-xl font-bold mb-6">İlgili Ürünler</h2>
          {relatedLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-xl bg-surface animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
