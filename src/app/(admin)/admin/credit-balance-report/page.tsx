"use client";

import { Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminCreditReportApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CreditBalanceReportPage() {
  const {
    loading, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters,
  } = useAdminList<Record<string, unknown>>({ fetchFn: adminCreditReportApi.list });

  const exportFile = async (type: "excel" | "pdf") => {
    try {
      const fn = type === "excel" ? adminCreditReportApi.export : adminCreditReportApi.exportPdf;
      const res = await fn(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `credit-balance.${type === "excel" ? "xlsx" : "pdf"}`;
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Bakiye Raporu" }]} />
      <AdminCard
        title="Bakiye Raporu"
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
              <Label className="mb-1 block text-xs">Ad</Label>
              <Input value={String(filters.name || "")} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">E-posta</Label>
              <Input value={String(filters.email || "")} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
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
                  <th className="pb-3 font-medium">Ad</th>
                  <th className="pb-3 font-medium">E-posta</th>
                  <th className="pb-3 font-medium">Telefon</th>
                  <th className="pb-3 font-medium">Bakiye</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={String(r.id)} className="border-b border-border/50">
                    <td className="py-3 font-medium">{String(r.name)}</td>
                    <td className="py-3">{String(r.email)}</td>
                    <td className="py-3">{String(r.phone)}</td>
                    <td className="py-3 font-semibold">{String(r.balance)}</td>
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
