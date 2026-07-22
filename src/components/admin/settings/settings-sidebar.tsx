"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BellRing,
  Building2,
  Coins,
  Cookie,
  CreditCard,
  Factory,
  FileText,
  FolderTree,
  Gift,
  Globe,
  Images,
  KeyRound,
  Languages,
  ListChecks,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Palette,
  Percent,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  Store,
  Tags,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SETTINGS_MENU: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin/settings/company", label: "Şirket", icon: Building2 },
  { href: "/admin/settings/site", label: "Site", icon: Globe },
  { href: "/admin/settings/mail", label: "E-Posta", icon: Mail },
  { href: "/admin/settings/shipping-setup", label: "Kargo Ayarları", icon: Truck },
  { href: "/admin/settings/otp", label: "OTP", icon: KeyRound },
  { href: "/admin/settings/notification", label: "Bildirimler", icon: Bell },
  { href: "/admin/settings/notification-alert", label: "Bildirim Uyarıları", icon: BellRing },
  { href: "/admin/settings/social-media", label: "Sosyal Medya", icon: Share2 },
  { href: "/admin/settings/cookies", label: "Çerezler", icon: Cookie },
  { href: "/admin/settings/analytics", label: "Analitik", icon: BarChart3 },
  { href: "/admin/settings/theme", label: "Tema", icon: Palette },
  { href: "/admin/settings/sliders", label: "Sliderlar", icon: Images },
  { href: "/admin/settings/currencies", label: "Para Birimleri", icon: Coins },
  { href: "/admin/settings/price-lists", label: "Fiyat Listeleri", icon: Tags },
  { href: "/admin/settings/product-categories", label: "Ürün Kategorileri", icon: FolderTree },
  { href: "/admin/settings/product-attributes", label: "Ürün Özellikleri", icon: ListChecks },
  { href: "/admin/settings/product-brands", label: "Ürün Markaları", icon: Award },
  { href: "/admin/settings/return-reasons", label: "İade Nedenleri", icon: RotateCcw },
  { href: "/admin/settings/suppliers", label: "Tedarikçiler", icon: Factory },
  { href: "/admin/settings/outlets", label: "Outlets", icon: Store },
  { href: "/admin/settings/benefits", label: "Ayrıcalıklar", icon: Gift },
  { href: "/admin/settings/units", label: "Birimler", icon: Ruler },
  { href: "/admin/settings/taxes", label: "Vergiler", icon: Percent },
  { href: "/admin/settings/pages", label: "Sayfalar", icon: FileText },
  { href: "/admin/settings/menu-sections", label: "Menü Bölümleri", icon: Menu },
  { href: "/admin/settings/role", label: "Rol ve Yetkiler", icon: ShieldCheck },
  { href: "/admin/settings/languages", label: "Diller", icon: Languages },
  { href: "/admin/settings/location-setup", label: "Konum Ayarları", icon: MapPin },
  { href: "/admin/settings/sms-gateway", label: "SMS Entegrasyonları", icon: MessageSquare },
  { href: "/admin/settings/payment-gateway", label: "Ödeme Entegrasyonları", icon: CreditCard },
];

export function SettingsSidebar() {
  const pathname = usePathname();
  return (
    <nav className="rounded-xl border border-border bg-white p-3 space-y-0.5 max-h-[calc(100vh-8rem)] overflow-y-auto">
      {SETTINGS_MENU.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-gray-100",
              isActive ? "bg-primary/5 text-primary" : "text-heading",
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-70" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
