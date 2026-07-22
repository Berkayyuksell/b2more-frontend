"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Plus, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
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
import { STATUS } from "@/lib/admin-enums";
import type { UserModuleKind } from "@/components/admin/user-form";

type UserRow = Record<string, unknown> & {
  id: number;
  name: string;
  email: string;
  phone?: string;
  country_code?: string;
  role?: string;
  status: number;
};

type UserListApi = {
  list: (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Record<string, unknown>>>;
  delete: (id: number) => Promise<unknown>;
  export: (params?: Record<string, unknown>) => Promise<{ data: Blob }>;
};

const MODULE_META: Record<
  UserModuleKind,
  {
    title: string;
    routeBase: string;
    exportFilename: string;
    createPermission: string;
    showPermission: string;
    editPermission: string;
    deletePermission: string;
  }
> = {
  employee: {
    title: "Çalışanlar",
    routeBase: "/admin/employees",
    exportFilename: "employees.xlsx",
    createPermission: "employees_create",
    showPermission: "employees_show",
    editPermission: "employees_edit",
    deletePermission: "employees_delete",
  },
  administrator: {
    title: "Yöneticiler",
    routeBase: "/admin/administrators",
    exportFilename: "administrators.xlsx",
    createPermission: "administrators_create",
    showPermission: "administrators_show",
    editPermission: "administrators_edit",
    deletePermission: "administrators_delete",
  },
};

export function UserListPage({ kind, api }: { kind: UserModuleKind; api: UserListApi }) {
  const meta = MODULE_META[kind];
  const {
    loading,
    error,
    items,
    page,
    setPage,
    lastPage,
    total,
    filters,
    setFilters,
    showFilters,
    setShowFilters,
    search,
    clearFilters,
    reload,
  } = useAdminList<Record<string, unknown>>({ fetchFn: api.list });

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    try {
      await api.delete(id);
      toast.success("Kayıt silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.export(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = meta.exportFilename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: meta.title }]} />

      <AdminCard
        title={meta.title}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission={meta.createPermission}>
              <Link href={`${meta.routeBase}/create`}>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" /> Ekle
                </Button>
              </Link>
            </PermissionGate>
          </>
        }
      >
        {showFilters && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg"
          >
            <div>
              <Label className="mb-1 block text-xs">Ad</Label>
              <Input value={String(filters.name || "")} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">E-posta</Label>
              <Input value={String(filters.email || "")} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Telefon</Label>
              <Input value={String(filters.phone || "")} onChange={(e) => setFilters({ ...filters, phone: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Durum</Label>
              <select
                value={String(filters.status || "")}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
              >
                <option value="">Tümü</option>
                <option value={String(STATUS.ACTIVE)}>Aktif</option>
                <option value={String(STATUS.INACTIVE)}>Pasif</option>
              </select>
            </div>
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" size="sm">
                <Search className="h-4 w-4 mr-1" /> Ara
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                Temizle
              </Button>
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
                    <th className="pb-3 font-medium">E-posta</th>
                    <th className="pb-3 font-medium">Telefon</th>
                    {kind === "employee" && <th className="pb-3 font-medium">Rol</th>}
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => {
                    const user = row as UserRow;
                    return (
                    <tr key={user.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium capitalize">{user.name}</td>
                      <td className="py-3">{user.email}</td>
                      <td className="py-3" dir="ltr">
                        {user.phone ? `${user.country_code || ""}${user.phone}` : "-"}
                      </td>
                      {kind === "employee" && <td className="py-3">{user.role || "-"}</td>}
                      <td className="py-3"><StatusBadge status={user.status} /></td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <PermissionGate permission={meta.showPermission}>
                            <Link href={`${meta.routeBase}/show/${user.id}`}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission={meta.editPermission}>
                            <Link href={`${meta.routeBase}/edit/${user.id}`}>
                              <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                            </Link>
                          </PermissionGate>
                          <PermissionGate permission={meta.deletePermission}>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(user.id)}>
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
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
