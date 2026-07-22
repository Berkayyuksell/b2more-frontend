"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CachedImage } from "@/components/ui/cached-image";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { productApi } from "@/lib/services";
import type { Product } from "@/types";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  logoPath?: string | null;
}

export function SearchOverlay({ open, onClose, logoPath }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (query.length <= 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      productApi
        .list({ name: query, paginate: 0 })
        .then((res) => setResults(res.data || []))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white px-4 py-5 animate-in fade-in duration-200">
      <div className="container max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Link href="/home" onClick={onClose}>
            <CachedImage path={logoPath} alt="Logo" width={96} height={32} priority className="h-8 w-auto object-contain" />
          </Link>
          <button type="button" onClick={onClose} className="p-2 text-danger hover:bg-danger/10 rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            onClose();
            router.push(`/product?name=${encodeURIComponent(query.trim())}`);
          }}
          className="w-full h-10 rounded-full flex items-center gap-2 px-4 mb-4 border border-border bg-surface focus-within:border-primary/30 focus-within:bg-white transition-all"
        >
          <Search className="h-4 w-4 text-muted flex-shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Ara..."
            className="w-full h-full bg-transparent outline-none text-sm"
          />
        </form>

        <div className="lg:hidden max-h-[calc(100vh-140px)] overflow-y-auto rounded-xl p-4 bg-surface">
          {results.length > 0 ? (
            <ul className="space-y-1">
              {results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push(`/product/${product.slug}`);
                    }}
                    className="w-full text-left py-2 px-2 rounded-lg truncate hover:bg-white hover:text-primary transition-colors text-sm"
                  >
                    {product.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : query.length > 2 ? (
            <p className="text-sm text-muted text-center py-4">Sonuç bulunamadı</p>
          ) : (
            <p className="text-sm text-muted text-center py-4">Aramak için en az 3 karakter yazın</p>
          )}
        </div>
      </div>
    </div>
  );
}
