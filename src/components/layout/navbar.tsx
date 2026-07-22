"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CachedImage } from "@/components/ui/cached-image";
import {
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { isAdminUser } from "@/lib/permissions";
import { useCartStore } from "@/store/cart-store";
import { useSettingsStore } from "@/store/settings-store";
import { categoryApi } from "@/lib/services";
import { useCart } from "@/hooks/use-cart";
import type { Category } from "@/types";
import { CartDrawer } from "./cart-drawer";
import { LanguageSwitcher } from "./language-switcher";
import { CategoryNav, MobileCategoryDrawer } from "./category-nav";
import { SearchOverlay } from "./search-overlay";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { useTranslation } from "@/hooks/use-translation";

export function Navbar() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const defaultPermission = useAuthStore((s) => s.defaultPermission);
  const showAdminLink = isAdminUser(user, defaultPermission);
  const setting = useSettingsStore((s) => s.setting);
  const items = useCartStore((s) => s.items);
  const { initCart } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const cartQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const logoPath = setting?.theme_logo || setting?.site_logo;

  useEffect(() => {
    initCart();
    categoryApi.tree().then((res) => setCategories(res.data || [])).catch(() => {});
  }, [initCart]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white shadow-sm mb-5 sm:mb-8">
        <div className="container py-3.5 px-4 lg:py-0">
          <div className="flex items-center justify-between gap-4 lg:gap-5">
            <div className="flex items-center flex-shrink-0 gap-4 lg:gap-5">
              <button
                type="button"
                className="lg:hidden p-1 -ml-1 text-heading"
                onClick={() => setCategoryOpen(true)}
                aria-label="Kategoriler"
              >
                <Menu className="h-6 w-6" />
              </button>
              <Link href="/home" className="flex-shrink-0 w-36 sm:w-44 lg:w-52">
                <CachedImage
                  path={logoPath}
                  alt="Logo"
                  width={208}
                  height={64}
                  className="h-11 sm:h-12 lg:h-14 w-auto max-w-full object-contain"
                  priority
                />
              </Link>
            </div>

            <CategoryNav categories={categories} />

            <div className="flex items-center flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 lg:py-5 lg:px-4 text-heading hover:text-primary transition-colors"
                aria-label={t("label.search")}
              >
                <Search className="h-5 w-5" />
              </button>

              <Link
                href="/wishlist"
                className="hidden lg:block relative p-2 lg:py-5 lg:px-2 text-heading hover:text-primary transition-colors"
              >
                <Heart className="h-5 w-5" />
              </Link>

              <div className="hidden lg:block">
                <LanguageSwitcher variant="header" reloadOnChange />
              </div>

              <div className="hidden lg:block relative group w-10">
                <button
                  type="button"
                  className="w-10 py-5 flex items-center justify-center text-heading hover:text-primary transition-colors"
                  aria-label="Hesabım"
                >
                  <User className="h-5 w-5" />
                </button>

                <div className="absolute right-0 top-full pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 origin-top scale-y-95 group-hover:scale-y-100">
                  {user ? (
                    <div className="w-60 rounded-2xl overflow-hidden shadow-[0_8px_40px_rgba(23,31,70,0.12)] bg-white">
                      <div className="flex items-center gap-3 p-4 border-b border-border">
                        <CachedImage
                          path={user.image}
                          alt={user.name}
                          width={44}
                          height={44}
                          sizes="44px"
                          className="w-11 h-11 rounded-full object-cover flex-shrink-0 bg-surface"
                        />
                        <dl className="min-w-0">
                          <dt className="font-semibold capitalize truncate">{user.name}</dt>
                          {user.phone && (
                            <dd className="text-sm text-muted truncate">
                              {user.country_code}
                              {user.phone}
                            </dd>
                          )}
                        </dl>
                      </div>
                      <nav className="flex flex-col py-2">
                        {showAdminLink && (
                          <Link href={`/admin/${defaultPermission?.url || "dashboard"}`} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors">
                            <LayoutGrid className="h-4 w-4 text-muted" />
                            Dashboard
                          </Link>
                        )}
                        <Link href="/account/order-history" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors">
                          <ShoppingBag className="h-4 w-4 text-muted" />
                          {t("button.my_orders")}
                        </Link>
                        <Link href="/account/return-orders" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors">
                          <RefreshCw className="h-4 w-4 text-muted" />
                          {t("menu.return_orders")}
                        </Link>
                        <Link href="/account/account-info" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors">
                          <User className="h-4 w-4 text-muted" />
                          {t("menu.account_info")}
                        </Link>
                        <Link href="/account/address" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors">
                          <MapPin className="h-4 w-4 text-muted" />
                          {t("menu.addresses")}
                        </Link>
                        <button
                          type="button"
                          onClick={() => { logout(); window.location.href = "/home"; }}
                          className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-surface transition-colors w-full text-left"
                        >
                          <LogOut className="h-4 w-4 text-muted" />
                          {t("button.logout")}
                        </button>
                      </nav>
                    </div>
                  ) : (
                    <div className="w-64 p-4 rounded-2xl shadow-[0_8px_40px_rgba(23,31,70,0.12)] bg-white">
                      <Link
                        href="/login"
                        className="block w-full text-center h-12 leading-[3rem] font-semibold rounded-full text-white bg-primary hover:opacity-90 transition-opacity"
                      >
                        {t("menu.login")}
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {user && (
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="hidden lg:block relative flex-shrink-0 ml-1"
                  aria-label="Sepet"
                >
                  <span className="w-10 h-10 flex items-center justify-center rounded-full bg-primary text-white">
                    <ShoppingBag className="h-5 w-5" />
                  </span>
                  {cartQty > 0 && (
                    <span className="absolute top-4 right-0.5 text-[10px] font-medium h-4 min-w-4 px-1 leading-[14px] text-center rounded-full border border-heading text-white bg-success">
                      {cartQty}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} logoPath={logoPath} />

      <MobileCategoryDrawer
        open={categoryOpen}
        onClose={() => setCategoryOpen(false)}
        categories={categories}
        logoPath={logoPath}
      />

      <MobileBottomNav
        onCategoriesOpen={() => setCategoryOpen(true)}
        onCartOpen={() => setCartOpen(true)}
      />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
