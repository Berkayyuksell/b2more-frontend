"use client";

import Link from "next/link";
import { useState } from "react";
import { Key, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminRoleApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/admin/forms/form-fields";

/** System roles that cannot be deleted (Vue roleEnum). */
const PROTECTED_ROLE_IDS = new Set([1, 2, 3, 4, 5]);

type RoleRow = { id: number; name: string; users_count?: number };

export function RoleListPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<RoleRow>({
    fetchFn: adminRoleApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<RoleRow>>,
    defaultParams: { order_column: "id", order_type: "asc" },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const openCreate = () => {
    setEditId(null);
    setName("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: RoleRow) => {
    setEditId(row.id);
    setName(row.name);
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editId) {
        await adminRoleApi.update(editId, { name });
        toast.success("Rol güncellendi");
      } else {
        await adminRoleApi.create({ name });
        toast.success("Rol eklendi");
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu rolü silmek istediğinize emin misiniz?")) return;
    try {
      await adminRoleApi.delete(id);
      toast.success("Rol silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Rol ve Yetkiler"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Rol Ekle
          </Button>
        }
      >
        {loading ? (
          <PageLoader />
        ) : (
          <>
            <ul className="divide-y divide-border">
              {items.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4"
                >
                  <div>
                    <span className="font-medium capitalize">{row.name}</span>
                    <span className="block text-sm text-muted">
                      ({row.users_count ?? 0}) üye
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/settings/role/${row.id}`}>
                      <Button variant="outline" size="sm">
                        <Key className="h-4 w-4 mr-1" /> Yetkiler
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {!PROTECTED_ROLE_IDS.has(row.id) && (
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {items.length === 0 && (
              <p className="text-center text-muted py-8">Kayıt bulunamadı</p>
            )}
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">{editId ? "Rol Düzenle" : "Rol Ekle"}</h3>
            <form onSubmit={handleSave}>
              <div>
                <Label className="mb-1 block text-sm">Ad *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
                <FieldError errors={errors} field="name" />
              </div>
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                  İptal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
