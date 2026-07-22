"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account/overview", label: "Özet" },
  { href: "/account/order-history", label: "Sipariş Geçmişi" },
  { href: "/account/return-orders", label: "İade Siparişleri" },
  { href: "/account/account-info", label: "Hesap Bilgileri" },
  { href: "/account/change-password", label: "Şifre Değiştir" },
  { href: "/account/address", label: "Adreslerim" },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-56 shrink-0">
      <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
              pathname === link.href || pathname.startsWith(link.href + "/")
                ? "bg-primary text-white"
                : "hover:bg-accent text-heading"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
