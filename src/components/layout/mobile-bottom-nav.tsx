"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid3X3, Heart, Home, ShoppingBag, User } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/use-translation";

interface MobileBottomNavProps {
  onCategoriesOpen: () => void;
  onCartOpen: () => void;
}

export function MobileBottomNav({ onCategoriesOpen, onCartOpen }: MobileBottomNavProps) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const cartQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const { t } = useTranslation();

  const linkClass = (path: string) =>
    cn(
      "flex flex-col items-center gap-1 text-muted transition-colors hover:text-primary",
      pathname === path && "text-primary",
    );

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 z-40 w-full flex items-center justify-between px-5 py-3 shadow-[0_-4px_20px_rgba(23,31,70,0.08)] bg-white">
      <Link href="/home" className={linkClass("/home")}>
        <Home className="h-5 w-5" />
        <span className="text-xs font-medium">{t("label.home")}</span>
      </Link>

      <button type="button" onClick={onCategoriesOpen} className="flex flex-col items-center gap-1 text-muted hover:text-primary transition-colors">
        <Grid3X3 className="h-5 w-5" />
        <span className="text-xs font-medium">{t("label.categories")}</span>
      </button>

      <button type="button" onClick={onCartOpen} className="relative -mt-11">
        <span className="flex h-12 w-12 items-center justify-center rounded-full shadow-lg bg-primary text-white">
          <ShoppingBag className="h-5 w-5" />
        </span>
        {cartQty > 0 && (
          <span className="absolute top-5 right-1.5 text-[10px] font-medium h-4 min-w-4 px-1 leading-[14px] text-center rounded-full border border-primary text-white bg-success">
            {cartQty}
          </span>
        )}
      </button>

      <Link href="/wishlist" className={linkClass("/wishlist")}>
        <Heart className="h-5 w-5" />
        <span className="text-xs font-medium">{t("menu.wishlist")}</span>
      </Link>

      {user ? (
        <Link href="/account/overview" className={linkClass("/account/overview")}>
          <User className="h-5 w-5" />
          <span className="text-xs font-medium">{t("menu.profile")}</span>
        </Link>
      ) : (
        <Link href="/login" className={linkClass("/login")}>
          <User className="h-5 w-5" />
          <span className="text-xs font-medium">{t("menu.login")}</span>
        </Link>
      )}
    </nav>
  );
}
