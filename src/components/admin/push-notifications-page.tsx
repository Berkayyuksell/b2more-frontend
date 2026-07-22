"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Trash2, Plus, Download, Filter, Search, X } from "lucide-react";
import { toast } from "sonner";
import { adminPushNotificationApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect } from "@/components/admin/forms/form-fields";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { downloadBlob } from "@/lib/admin-api";

type PushRow = Record<string, unknown> & {
  id: number;
  title: string;
  role?: string;
  customer?: string;
};

type SelectOption = { id: number; name: string };

const DEFAULT_FILTERS = {
  title: "",
  role_id: "",
  user_id: "",
};

const DEFAULT_FORM = {
  title: "",
  description: "",
  role_id: "",
  user_id: "",
};

export function PushNotificationsPage() {
  const [roles, setRoles] = useState<SelectOption[]>([]);
  const [users, setUsers] = useState<SelectOption[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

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
  } = useAdminList<PushRow>({
    fetchFn: adminPushNotificationApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<PushRow>>,
    defaultParams: DEFAULT_FILTERS,
  });

  const loadUsers = (roleId?: string) => {
    const params: Record<string, unknown> = {};
    if (roleId) params.role_id = roleId;
    adminPushNotificationApi
      .users(params)
      .then((res) => {
        setUsers(
          ((res.data || []) as Record<string, unknown>[]).map((u) => ({
            id: Number(u.id),
            name: String(u.name || ""),
          })),
        );
      })
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    adminPushNotificationApi
      .roles()
      .then((res) => {
        setRoles(
          ((res.data || []) as Record<string, unknown>[]).map((r) => ({
            id: Number(r.id),
            name: String(r.name || ""),
          })),
        );
      })
      .catch(() => setRoles([]));
    loadUsers();
  }, []);

  const handleFilterRoleChange = (roleId: string) => {
    setFilters({ ...filters, role_id: roleId, user_id: "" });
    loadUsers(roleId || undefined);
  };

  const handleFormRoleChange = (roleId: string) => {
    setForm({ ...form, role_id: roleId, user_id: "" });
    loadUsers(roleId || undefined);
  };

  const openCreate = () => {
    setForm(DEFAULT_FORM);
    setImageFile(null);
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setForm(DEFAULT_FORM);
    setImageFile(null);
    setErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("description", form.description);
      fd.append("role_id", form.role_id || "0");
      fd.append("user_id", form.user_id || "0");
      if (imageFile) fd.append("image", imageFile);

      await adminPushNotificationApi.create(fd);
      toast.success("Push bildirimi oluşturuldu");
      closeModal();
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu bildirimi silmek istediğinize emin misiniz?")) return;
    try {
      await adminPushNotificationApi.delete(id);
      toast.success("Bildirim silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminPushNotificationApi.export(filters);
      downloadBlob(res, "push-notifications.xlsx");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Push Bildirimleri" }]} />
      <AdminCard
        title="Push Bildirimleri"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission="push-notifications_create">
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4 mr-1" /> Bildirim Ekle
              </Button>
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
              <Label className="mb-1 block text-xs">Başlık</Label>
              <Input
                value={String(filters.title || "")}
                onChange={(e) => setFilters({ ...filters, title: e.target.value })}
              />
            </div>
            <FormSelect
              label="Rol"
              value={String(filters.role_id || "")}
              onChange={handleFilterRoleChange}
              options={roles.map((r) => ({ value: r.id, label: r.name }))}
              placeholder="Tümü"
            />
            <FormSelect
              label="Kullanıcı"
              value={String(filters.user_id || "")}
              onChange={(v) => setFilters({ ...filters, user_id: v })}
              options={users.map((u) => ({ value: u.id, label: u.name }))}
              placeholder="Tümü"
            />
            <div className="flex items-end gap-2">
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
          <p className="text-center py-8 text-danger">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-center py-8 text-muted">Kayıt bulunamadı</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="py-3 px-2 font-medium">Başlık</th>
                  <th className="py-3 px-2 font-medium">Rol</th>
                  <th className="py-3 px-2 font-medium">Kullanıcı</th>
                  <th className="py-3 px-2 font-medium w-24">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="border-b border-border/60 hover:bg-surface/50">
                    <td className="py-3 px-2">{row.title || "-"}</td>
                    <td className="py-3 px-2">{row.role || "-"}</td>
                    <td className="py-3 px-2">{row.customer || "-"}</td>
                    <td className="py-3 px-2">
                      <div className="flex gap-1">
                        <PermissionGate permission="push-notifications_show">
                          <Link href={`/admin/push-notifications/show/${row.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </PermissionGate>
                        <PermissionGate permission="push-notifications_delete">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-danger"
                            onClick={() => handleDelete(row.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </PermissionGate>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold">Push Bildirimi Ekle</h3>
              <button type="button" onClick={closeModal} className="p-1 rounded hover:bg-surface">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect
                  label="Rol"
                  value={form.role_id}
                  onChange={handleFormRoleChange}
                  options={roles.map((r) => ({ value: r.id, label: r.name }))}
                  placeholder="Seçin"
                  error={errors.role_id?.[0]}
                />
                <FormSelect
                  label="Kullanıcı"
                  value={form.user_id}
                  onChange={(v) => setForm({ ...form, user_id: v })}
                  options={users.map((u) => ({ value: u.id, label: u.name }))}
                  placeholder="Seçin"
                  error={errors.user_id?.[0]}
                />
              </div>
              <div>
                <Label className="mb-1 block text-sm">
                  Başlık <span className="text-danger">*</span>
                </Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                <FieldError errors={errors} field="title" />
              </div>
              <div>
                <Label className="mb-1 block text-sm">Görsel</Label>
                <Input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
                <FieldError errors={errors} field="image" />
              </div>
              <div>
                <Label className="mb-1 block text-sm">
                  Açıklama <span className="text-danger">*</span>
                </Label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                />
                <FieldError errors={errors} field="description" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={closeModal}>
                  Kapat
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
