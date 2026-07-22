"use client";

import { createElement } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Store, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useSettingsStore } from "@/store/settings-store";
import { getImageUrl, cn } from "@/lib/utils";
import { getAdminMenuIcon } from "@/lib/admin-menu-icons";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useTranslation } from "@/hooks/use-translation";
import type { MenuItem } from "@/types";

function getMenuLabel(item: MenuItem, t: (key: string) => string): string {
  const key = `menu.${item.language}`;
  const translated = t(key);
  return translated !== key ? translated : item.name;
}

function MenuLink({
  item,
  onNavigate,
}: {
  item: MenuItem;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const href = item.url === "#" ? "#" : `/admin/${item.url}`;
  const isActive = item.url !== "#" && pathname.startsWith(`/admin/${item.url}`);
  const icon = getAdminMenuIcon(item.url, item.language);

  if (item.url === "#") {
    return (
      <li className="px-3 pt-4 pb-1">
        <span className="text-xs font-medium uppercase tracking-widest text-gray-400">
          {getMenuLabel(item, t)}
        </span>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium capitalize transition-colors hover:bg-gray-100",
          isActive && "bg-primary/5 text-primary"
        )}
      >
        {createElement(icon, { className: "h-4 w-4 shrink-0 opacity-70" })}
        <span>{getMenuLabel(item, t)}</span>
      </Link>
    </li>
  );
}

export function AdminSidebar({ mobile = false, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const menu = useAuthStore((s) => s.menu);
  const setting = useSettingsStore((s) => s.setting);
  const logo = getImageUrl(setting?.theme_logo || setting?.site_logo);

  const content = (
    <>
      {mobile && (
        <div className="flex items-center justify-between mb-6">
          <Link href="/admin/dashboard" className="block w-24" onClick={onClose}>
            <Image src={logo} alt="Logo" width={96} height={32} className="w-full h-auto object-contain" unoptimized />
          </Link>
          <button onClick={onClose} className="p-1 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
      <nav>
        <ul className="space-y-0.5">
          {menu.map((item) => (
            <div key={item.id}>
              <MenuLink item={item} onNavigate={onClose} />
              {item.children?.map((child) => (
                <MenuLink key={child.id} item={child} onNavigate={onClose} />
              ))}
            </div>
          ))}
        </ul>
      </nav>
    </>
  );

  if (mobile) {
    return <div className="p-4">{content}</div>;
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:fixed lg:top-16 lg:left-0 lg:z-30 lg:w-[260px] lg:h-[calc(100vh-64px)] lg:border-r lg:border-border lg:bg-white lg:px-3 lg:py-4 lg:overflow-y-auto">
      {content}
    </aside>
  );
}

export function AdminNavbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const setting = useSettingsStore((s) => s.setting);
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logo = getImageUrl(setting?.theme_logo || setting?.site_logo);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-border bg-white px-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-surface"
            onClick={() => setSidebarOpen(true)}
            aria-label={t("menu.settings_menu")}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/admin/dashboard" className="flex-shrink-0 w-16">
            <Image
              src={logo}
              alt="Logo"
              width={64}
              height={24}
              className="h-6 w-full object-contain object-left"
              unoptimized
              priority
            />
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher reloadOnChange={false} />
          <Link
            href="/home"
            className="hidden sm:flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors"
          >
            <Store className="h-4 w-4" />
            {t("label.home")}
          </Link>
          <div className="flex items-center gap-2 pl-3 border-l border-border">
            <Image
              src={getImageUrl(user?.image)}
              alt={user?.name || ""}
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-cover"
              unoptimized
            />
            <div className="hidden sm:block">
              <p className="text-xs text-muted">{t("label.hello")}</p>
              <p className="text-sm font-semibold leading-tight">{user?.name}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            className="text-sm text-danger hover:underline"
          >
            {t("button.logout")}
          </button>
        </div>
      </header>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-xl overflow-y-auto">
            <AdminSidebar mobile onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
