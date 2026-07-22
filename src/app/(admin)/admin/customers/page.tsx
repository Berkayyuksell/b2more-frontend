"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Plus, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminCustomerApi } from "@/lib/admin-api";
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

type Customer = Record<string, unknown> & {
  id: number;
  name: string;
  email: string;
  phone: string;
  country_code: string;
  customer_code: string;
  status: number;
  price_list?: { name: string };
};

export default function AdminCustomersPage() {
  const {
    loading, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters, reload,
  } = useAdminList<Customer>({
    fetchFn: adminCustomerApi.list as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Customer>>,
  });

  const handleDelete = async (id: number) => {
    if (id === 2) { toast.error("Bu müşteri silinemez"); return; }
    if (!confirm("Bu müşteriyi silmek istediğinize emin misiniz?")) return;
    try {
      await adminCustomerApi.delete(id);
      toast.success("Müşteri silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminCustomerApi.export(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "customers.xlsx";
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Müşteriler" }]} />
      <AdminCard
        title="Müşteriler"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission="customers_create">
              <Link href="/admin/customers/create">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" /> Müşteri Ekle
                </Button>
              </Link>
            </PermissionGate>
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
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Ad</th>
                    <th className="pb-3 font-medium">E-posta</th>
                    <th className="pb-3 font-medium">Telefon</th>
                    <th className="pb-3 font-medium">Müşteri Kodu</th>
                    <th className="pb-3 font-medium">Fiyat Listesi</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium">{c.name}</td>
                      <td className="py-3">{c.email}</td>
                      <td className="py-3">{c.country_code}{c.phone}</td>
                      <td className="py-3">{c.customer_code}</td>
                      <td className="py-3">{c.price_list?.name || "-"}</td>
                      <td className="py-3"><StatusBadge status={c.status} /></td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <PermissionGate permission="customers_show">
                            <Link href={`/admin/customers/show/${c.id}`}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="customers_edit">
                            <Link href={`/admin/customers/edit/${c.id}`}>
                              <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission="customers_delete">
                            {c.id !== 2 && (
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}>
                                <Trash2 className="h-4 w-4 text-danger" />
                              </Button>
                            )}
                          </PermissionGate>
                        </div>
                      </td>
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
