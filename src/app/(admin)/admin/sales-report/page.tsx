"use client";

import { useEffect, useState } from "react";
import { Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminSalesReportApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAYMENT_STATUS } from "@/lib/admin-enums";

function ReportOverview({ overview }: { overview: Record<string, unknown> | null }) {
  if (!overview) return null;
  const cards = [
    { label: "Toplam Sipariş", value: overview.total_orders },
    { label: "Toplam Kazanç", value: overview.total_earnings },
    { label: "Toplam İndirim", value: overview.total_discounts },
    { label: "Toplam Kargo", value: overview.total_shipping_charges },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border border-border bg-white p-4">
          <p className="text-xs text-muted mb-1">{c.label}</p>
          <p className="text-xl font-bold">{String(c.value ?? "-")}</p>
        </div>
      ))}
    </div>
  );
}

export default function SalesReportPage() {
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const {
    loading, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters,
  } = useAdminList<Record<string, unknown>>({ fetchFn: adminSalesReportApi.list });

  useEffect(() => {
    adminSalesReportApi.overview().then((res) => setOverview(res.data)).catch(() => {});
  }, []);

  const exportFile = async (type: "excel" | "pdf") => {
    try {
      const fn = type === "excel" ? adminSalesReportApi.export : adminSalesReportApi.exportPdf;
      const res = await fn(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sales-report.${type === "excel" ? "xlsx" : "pdf"}`;
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Satış Raporu" }]} />
      <ReportOverview overview={overview} />
      <AdminCard
        title="Satış Raporu"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}><Filter className="h-4 w-4 mr-1" /> Filtre</Button>
            <Button variant="outline" size="sm" onClick={() => exportFile("excel")}><Download className="h-4 w-4 mr-1" /> Excel</Button>
            <Button variant="outline" size="sm" onClick={() => exportFile("pdf")}><Download className="h-4 w-4 mr-1" /> PDF</Button>
          </>
        }
      >
        {showFilters && (
          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 p-4 bg-surface rounded-lg">
            <div>
              <Label className="mb-1 block text-xs">Sipariş No</Label>
              <Input value={String(filters.order_serial_no || "")} onChange={(e) => setFilters({ ...filters, order_serial_no: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Başlangıç</Label>
              <Input type="date" value={String(filters.from_date || "")} onChange={(e) => setFilters({ ...filters, from_date: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Bitiş</Label>
              <Input type="date" value={String(filters.to_date || "")} onChange={(e) => setFilters({ ...filters, to_date: e.target.value })} />
            </div>
            <div className="flex items-end gap-2 sm:col-span-3">
              <Button type="submit" size="sm"><Search className="h-4 w-4 mr-1" /> Ara</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Temizle</Button>
            </div>
          </form>
        )}
        {loading ? <PageLoader /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Sipariş No</th>
                    <th className="pb-3 font-medium">Tarih</th>
                    <th className="pb-3 font-medium">Toplam</th>
                    <th className="pb-3 font-medium">Para Birimi</th>
                    <th className="pb-3 font-medium">İndirim</th>
                    <th className="pb-3 font-medium">Kargo</th>
                    <th className="pb-3 font-medium">Ödeme</th>
                    <th className="pb-3 font-medium">Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr key={String(r.id)} className="border-b border-border/50">
                      <td className="py-3 font-medium">{String(r.order_serial_no)}</td>
                      <td className="py-3 text-muted">{String(r.order_datetime)}</td>
                      <td className="py-3">{String(r.total_amount_price)}</td>
                      <td className="py-3">{String(r.currency_code)}</td>
                      <td className="py-3">{String(r.discount_amount_price)}</td>
                      <td className="py-3">{String(r.shipping_amount_price)}</td>
                      <td className="py-3">{String(r.payment_method_name || r.pos_payment_method_name || "-")}</td>
                      <td className="py-3">{PAYMENT_STATUS[r.payment_status as number] || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
