"use client";

import { useEffect, useState } from "react";
import { DollarSign, Package, Users, FileText } from "lucide-react";
import { adminDashboardApi } from "@/lib/services";
import { PageLoader } from "@/components/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";
import { useLanguageStore } from "@/store/language-store";

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const locale = useLanguageStore((s) => s.currentLanguageCode);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Record<string, string>>({});

  const statCards = [
    { key: "total_sales", label: t("label.total_earnings"), icon: DollarSign, color: "bg-[#FD0063]" },
    { key: "total_orders", label: t("label.total_orders"), icon: Package, color: "bg-[#F23E14]" },
    { key: "total_customers", label: t("label.total_customers"), icon: Users, color: "bg-[#9353DE]" },
    { key: "total_products", label: t("label.total_products"), icon: FileText, color: "bg-[#0072F4]" },
  ] as const;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminDashboardApi.totalSales(),
      adminDashboardApi.totalOrders(),
      adminDashboardApi.totalCustomers(),
      adminDashboardApi.totalProducts(),
    ])
      .then(([sales, orders, customers, products]) => {
        setStats({
          total_sales: sales.data.total_sales,
          total_orders: orders.data.total_orders,
          total_customers: customers.data.total_customers,
          total_products: products.data.total_products,
        });
      })
      .finally(() => setLoading(false));
  }, [locale]);

  if (loading) return <PageLoader />;

  return (
    <div>
      <h1 className="text-xl font-bold text-heading mb-6 capitalize">{t("menu.overview")}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ key, label, icon: Icon, color }) => (
          <div key={key} className={`${color} p-4 rounded-lg flex items-center gap-4`}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-white">
              <Icon className="h-6 w-6 text-heading" />
            </div>
            <div>
              <h3 className="font-medium text-sm text-white capitalize">{label}</h3>
              <h4 className="font-semibold text-[22px] text-white">{stats[key] ?? "-"}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("menu.order_statistics")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              {t("message.important_info")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("label.sales_summary")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              {t("message.important_info")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
