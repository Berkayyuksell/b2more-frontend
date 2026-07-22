"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CachedImage } from "@/components/ui/cached-image";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const HEADER_OFFSET = 68;

interface MobileCategoryDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  logoPath?: string | null;
}

export function MobileCategoryDrawer({
  open,
  onClose,
  categories,
  logoPath,
}: MobileCategoryDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside className="absolute left-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl overflow-y-auto drawer-enter">
        <div className="py-4 flex items-center justify-between px-4 border-b border-border">
          <Link href="/home" onClick={onClose}>
            <CachedImage path={logoPath} alt="Logo" width={128} height={40} priority className="h-10 w-auto object-contain" />
          </Link>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-accent text-danger">
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="px-4 py-3 pb-8">
          {categories.map((category) => (
            <MobileCategoryRow key={category.id} category={category} onClose={onClose} />
          ))}
        </ul>
      </aside>
    </div>
  );
}

function MobileCategoryRow({
  category,
  onClose,
  depth = 0,
}: {
  category: Category;
  onClose: () => void;
  depth?: number;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = category.children && category.children.length > 0;

  return (
    <li className="border-b border-border/60 last:border-0">
      <div className="flex items-center" style={{ paddingLeft: depth * 12 }}>
        <Link
          href={`/product?category=${category.slug}`}
          onClick={onClose}
          className={cn(
            "flex-1 py-3 font-medium capitalize hover:text-primary transition-colors",
            depth === 0 ? "text-base text-heading" : "text-sm text-muted",
          )}
        >
          {category.name}
        </Link>
        {hasChildren && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="p-2 text-muted hover:text-primary"
            aria-label={`${category.name} alt kategorileri`}
          >
            <ChevronRight className={cn("h-4 w-4 transition-transform", open && "rotate-90")} />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul>
          {category.children!.map((child) => (
            <MobileCategoryRow key={child.id} category={child} onClose={onClose} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

interface CategoryNavProps {
  categories: Category[];
}

function SubcategoryCell({ subcat }: { subcat: Category }) {
  const hasGrandchildren = subcat.children && subcat.children.length > 0;

  return (
    <div className="min-w-0">
      <Link
        href={`/product?category=${subcat.slug}`}
        className="block text-sm font-semibold capitalize text-heading hover:text-primary transition-colors leading-snug"
      >
        {subcat.name}
      </Link>
      {hasGrandchildren && (
        <ul className="mt-2 space-y-1">
          {subcat.children!.map((child) => (
            <li key={child.id}>
              <Link
                href={`/product?category=${child.slug}`}
                className="block text-xs text-muted capitalize hover:text-primary transition-colors py-0.5"
              >
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const activeCategory = categories.find((c) => c.id === activeId) ?? null;

  const toggleCategory = useCallback((category: Category) => {
    const hasChildren = category.children && category.children.length > 0;
    if (!hasChildren) return;
    setActiveId((prev) => (prev === category.id ? null : category.id));
  }, []);

  useEffect(() => {
    if (activeId == null) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current?.contains(target)) return;
      if ((target as Element).closest?.("[data-category-panel]")) return;
      setActiveId(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveId(null);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeId]);

  if (categories.length === 0) return null;

  return (
    <>
      <nav ref={navRef} className="hidden lg:block flex-1 min-w-0 px-2 xl:px-4">
        <ul className="flex items-center justify-center gap-0.5 xl:gap-1">
          {categories.map((category) => {
            const hasChildren = category.children && category.children.length > 0;
            const isActive = activeId === category.id;

            return (
              <li key={category.id} className="relative">
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className={cn(
                      "relative inline-flex items-center gap-1.5 capitalize font-semibold py-5 px-3 xl:px-4 whitespace-nowrap transition-colors",
                      isActive ? "text-primary" : "text-heading hover:text-primary",
                    )}
                    aria-expanded={isActive}
                  >
                    {category.name}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 opacity-70 transition-transform duration-200",
                        isActive && "rotate-180",
                      )}
                    />
                    <span
                      className={cn(
                        "absolute bottom-3 left-3 right-3 h-0.5 rounded-full bg-primary origin-center transition-transform duration-200 pointer-events-none",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </button>
                ) : (
                  <Link
                    href={`/product?category=${category.slug}`}
                    onClick={() => setActiveId(null)}
                    className="inline-flex items-center gap-1 capitalize font-semibold py-5 px-3 xl:px-4 whitespace-nowrap text-heading hover:text-primary transition-colors"
                  >
                    {category.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {activeCategory?.children && activeCategory.children.length > 0 && (
        <div
          data-category-panel
          className="fixed left-0 right-0 z-30 bg-white border-t border-border shadow-[0_16px_40px_rgba(23,31,70,0.1)] mega-menu-enter hidden lg:block"
          style={{ top: HEADER_OFFSET }}
        >
          <div className="container px-4 py-6 md:py-7 max-h-[min(480px,calc(100vh-120px))] overflow-y-auto thin-scroll">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-5">
              {activeCategory.children.map((subcat) => (
                <SubcategoryCell key={subcat.id} subcat={subcat} />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
