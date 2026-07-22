"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Plus, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminPurchaseApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { PURCHASE_STATUS, PAYMENT_STATUS } from "@/lib/admin-enums";
import { getNestedValue, formatCellValue } from "@/lib/admin-utils";

type Row = Record<string, unknown> & { id: number };

export default function PurchaseListPage() {
  const {
    loading, error, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters, reload,
  } = useAdminList<Row>({
    fetchFn: adminPurchaseApi.list as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Row>>,
  });

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    try {
      await adminPurchaseApi.delete(id);
      toast.success("Kayıt silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminPurchaseApi.export?.(filters);
      if (!res) return;
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "purchases.xlsx";
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Satın Alma" }]} />
      <AdminCard
        title="Satın Alma"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission="purchase_create">
              <Link href="/admin/purchase/add">
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Satın Alma Ekle</Button>
              </Link>
            </PermissionGate>
          </>
        }
      >
        {showFilters && (
          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg">
            <div>
              <Label className="mb-1 block text-xs">Referans No</Label>
              <Input value={String(filters.reference_no || "")} onChange={(e) => setFilters({ ...filters, reference_no: e.target.value })} />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" size="sm"><Search className="h-4 w-4 mr-1" /> Ara</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Temizle</Button>
            </div>
          </form>
        )}

        {loading ? <PageLoader /> : error ? (
          <div className="text-center py-8">
            <p className="text-danger mb-3">{error}</p>
            <Button variant="outline" size="sm" onClick={reload}>Tekrar Dene</Button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Tedarikçi</th>
                    <th className="pb-3 font-medium">Tarih</th>
                    <th className="pb-3 font-medium">Referans No</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Toplam</th>
                    <th className="pb-3 font-medium">Ödeme</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3">{formatCellValue(getNestedValue(row, "supplier.name"))}</td>
                      <td className="py-3">{formatCellValue(row.converted_date)}</td>
                      <td className="py-3">{formatCellValue(row.reference_no)}</td>
                      <td className="py-3">{formatCellValue(PURCHASE_STATUS[Number(row.status)] ?? row.status)}</td>
                      <td className="py-3">{formatCellValue(row.total_flat_price)}</td>
                      <td className="py-3">{formatCellValue(PAYMENT_STATUS[Number(row.payment_status)] ?? row.payment_status)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <PermissionGate permission="purchase_show">
                            <Link href={`/admin/purchase/show/${row.id}`}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="purchase_edit">
                            <Link href={`/admin/purchase/edit/${row.id}`}>
                              <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="purchase_delete">
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && <p className="text-center text-muted py-8">Kayıt bulunamadı</p>}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
