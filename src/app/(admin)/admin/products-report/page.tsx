"use client";

import { useEffect, useState } from "react";
import { Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminProductsReportApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProductsReportPage() {
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const {
    loading, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters,
  } = useAdminList<Record<string, unknown>>({ fetchFn: adminProductsReportApi.list });

  useEffect(() => {
    adminProductsReportApi.overview().then((res) => setOverview(res.data)).catch(() => {});
  }, []);

  const exportFile = async (type: "excel" | "pdf") => {
    try {
      const fn = type === "excel" ? adminProductsReportApi.export : adminProductsReportApi.exportPdf;
      const res = await fn(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `products-report.${type === "excel" ? "xlsx" : "pdf"}`;
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Ürün Raporu" }]} />
      {overview && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Toplam Ürün", value: overview.total_products },
            { label: "Toplam Kategori", value: overview.total_categories },
            { label: "Satılan Adet", value: overview.total_sold_quantity },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-border bg-white p-4">
              <p className="text-xs text-muted">{c.label}</p>
              <p className="text-xl font-bold">{String(c.value ?? "-")}</p>
            </div>
          ))}
        </div>
      )}
      <AdminCard
        title="Ürün Raporu"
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
              <Label className="mb-1 block text-xs">Ürün Adı</Label>
              <Input value={String(filters.name || "")} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Başlangıç</Label>
              <Input type="date" value={String(filters.from_date || "")} onChange={(e) => setFilters({ ...filters, from_date: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Bitiş</Label>
              <Input type="date" value={String(filters.to_date || "")} onChange={(e) => setFilters({ ...filters, to_date: e.target.value })} />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" size="sm"><Search className="h-4 w-4 mr-1" /> Ara</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Temizle</Button>
            </div>
          </form>
        )}
        {loading ? <PageLoader /> : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-3 font-medium">Ürün</th>
                  <th className="pb-3 font-medium">Kategori</th>
                  <th className="pb-3 font-medium">Satılan Adet</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={String(r.id)} className="border-b border-border/50">
                    <td className="py-3 font-medium">{String(r.name)}</td>
                    <td className="py-3">{String(r.category_name || "-")}</td>
                    <td className="py-3">{String(r.sold_quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
