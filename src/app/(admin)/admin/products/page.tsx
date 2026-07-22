"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Plus, Search, Download, Filter } from "lucide-react";
import { toast } from "sonner";
import { adminProductApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";

type Product = Record<string, unknown> & {
  id: number;
  name: string;
  category_name?: string;
  flat_buying_price?: string;
  flat_selling_price?: string;
  status: number;
};

export default function AdminProductsPage() {
  const {
    loading, error, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters, reload,
  } = useAdminList<Product>({
    fetchFn: adminProductApi.list as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Product>>,
  });

  const handleDelete = async (id: number) => {
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
    try {
      await adminProductApi.delete(id);
      toast.success("Ürün silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminProductApi.export(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "products.xlsx";
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Ürünler" }]} />

      <AdminCard
        title="Ürünler"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission="products_create">
              <Link href="/admin/products/create">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" /> Ürün Ekle
                </Button>
              </Link>
            </PermissionGate>
          </>
        }
      >
        {showFilters && (
          <form
            onSubmit={(e) => { e.preventDefault(); search(); }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg"
          >
            <div>
              <Label className="mb-1 block text-xs">Ad</Label>
              <Input value={String(filters.name || "")} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">SKU</Label>
              <Input value={String(filters.sku || "")} onChange={(e) => setFilters({ ...filters, sku: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Durum</Label>
              <select
                value={String(filters.status || "")}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
              >
                <option value="">Tümü</option>
                <option value="5">Aktif</option>
                <option value="10">Pasif</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" size="sm"><Search className="h-4 w-4 mr-1" /> Ara</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Temizle</Button>
            </div>
          </form>
        )}

        {loading ? (
          <PageLoader />
        ) : error ? (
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
                    <th className="pb-3 font-medium">Ad</th>
                    <th className="pb-3 font-medium">Kategori</th>
                    <th className="pb-3 font-medium">Alış</th>
                    <th className="pb-3 font-medium">Satış</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium max-w-[200px] truncate">{p.name}</td>
                      <td className="py-3 text-muted">{p.category_name || "-"}</td>
                      <td className="py-3">{p.flat_buying_price}</td>
                      <td className="py-3">{p.flat_selling_price}</td>
                      <td className="py-3"><StatusBadge status={p.status} /></td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <PermissionGate permission="products_show">
                            <Link href={`/admin/products/show/${p.id}`}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="products_edit">
                            <Link href={`/admin/products/edit/${p.id}`}>
                              <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="products_delete">
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && <p className="text-center text-muted py-8">Ürün bulunamadı</p>}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
