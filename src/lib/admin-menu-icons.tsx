import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Boxes,
  Globe,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  Megaphone,
  Monitor,
  Package,
  PackageX,
  PieChart,
  RefreshCw,
  Receipt,
  RotateCcw,
  Settings,
  Shield,
  ShoppingCart,
  Ticket,
  TrendingUp,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";

const MENU_ICONS_BY_URL: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  products: Package,
  purchase: ShoppingCart,
  damages: PackageX,
  stock: Boxes,
  pos: Monitor,
  "pos-orders": Receipt,
  "online-orders": Globe,
  "return-orders": RotateCcw,
  "return-and-refunds": RefreshCw,
  coupons: Ticket,
  promotions: Megaphone,
  "product-sections": LayoutGrid,
  "push-notifications": Bell,
  subscribers: Mail,
  administrators: Shield,
  customers: UserCircle,
  employees: Users,
  transactions: ArrowLeftRight,
  "sales-report": TrendingUp,
  "products-report": BarChart3,
  "credit-balance-report": PieChart,
  settings: Settings,
};

const MENU_ICONS_BY_LANGUAGE: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  products: Package,
  purchase: ShoppingCart,
  damages: PackageX,
  stock: Boxes,
  pos: Monitor,
  pos_orders: Receipt,
  online_orders: Globe,
  return_orders: RotateCcw,
  return_and_refunds: RefreshCw,
  coupons: Ticket,
  promotions: Megaphone,
  product_sections: LayoutGrid,
  push_notifications: Bell,
  subscribers: Mail,
  administrators: Shield,
  customers: UserCircle,
  employees: Users,
  transactions: ArrowLeftRight,
  sales_report: TrendingUp,
  products_report: BarChart3,
  credit_balance_report: PieChart,
  settings: Settings,
};

export function getAdminMenuIcon(url: string, language: string): LucideIcon {
  if (url && url !== "#") {
    const byUrl = MENU_ICONS_BY_URL[url];
    if (byUrl) return byUrl;
  }

  const byLanguage = MENU_ICONS_BY_LANGUAGE[language];
  if (byLanguage) return byLanguage;

  return LayoutDashboard;
}
