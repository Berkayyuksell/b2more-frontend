"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminLanguageApi, adminSettingsApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { DISPLAY_MODE, STATUS } from "@/lib/admin-enums";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, RadioGroup } from "@/components/admin/forms/form-fields";

type LanguageRow = {
  id: number;
  name: string;
  code: string;
  status: number;
  display_mode: number;
  image?: string;
};

const DISPLAY_MODE_OPTIONS = [
  { value: DISPLAY_MODE.LTR, label: "LTR" },
  { value: DISPLAY_MODE.RTL, label: "RTL" },
];

const STATUS_OPTIONS = [
  { value: STATUS.ACTIVE, label: "Aktif" },
  { value: STATUS.INACTIVE, label: "Pasif" },
];

export function LanguagesPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<LanguageRow>({
    fetchFn: adminLanguageApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<LanguageRow>>,
    defaultParams: { order_column: "id", order_type: "desc" },
  });

  const [defaultLanguageId, setDefaultLanguageId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [displayMode, setDisplayMode] = useState<number>(DISPLAY_MODE.LTR);
  const [status, setStatus] = useState<number>(STATUS.ACTIVE);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.site.get().then((res) => {
      const id = res.data?.site_default_language;
      if (id != null) setDefaultLanguageId(Number(id));
    }).catch(() => {});
  }, []);

  const resetForm = () => {
    setEditId(null);
    setName("");
    setCode("");
    setDisplayMode(DISPLAY_MODE.LTR);
    setStatus(STATUS.ACTIVE);
    setImageFile(null);
    setErrors({});
  };

  const openCreate = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (row: LanguageRow) => {
    setEditId(row.id);
    setName(row.name);
    setCode(row.code);
    setDisplayMode(Number(row.display_mode) || DISPLAY_MODE.LTR);
    setStatus(Number(row.status) || STATUS.ACTIVE);
    setImageFile(null);
    setErrors({});
    setModalOpen(true);
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("name", name);
    fd.append("code", code);
    fd.append("status", String(status));
    fd.append("display_mode", String(displayMode));
    if (imageFile) fd.append("image", imageFile);
    return fd;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const fd = buildFormData();
      if (editId) {
        await adminLanguageApi.update(editId, fd);
        toast.success("Dil güncellendi");
      } else {
        await adminLanguageApi.create(fd);
        toast.success("Dil eklendi");
      }
      setModalOpen(false);
      resetForm();
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu dili silmek istediğinize emin misiniz?")) return;
    try {
      await adminLanguageApi.delete(id);
      toast.success("Dil silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Diller"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Dil Ekle
          </Button>
        }
      >
        {loading ? (
          <PageLoader />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Ad</th>
                    <th className="pb-3 font-medium">Kod</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50">
                      <td className="py-3 capitalize">
                        {row.name}
                        {defaultLanguageId === row.id && (
                          <span className="text-muted"> (Varsayılan)</span>
                        )}
                      </td>
                      <td className="py-3 uppercase">{row.code}</td>
                      <td className="py-3">
                        <StatusBadge status={Number(row.status)} />
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Link href={`/admin/settings/languages/${row.id}`}>
                            <Button variant="ghost" size="icon" aria-label="Görüntüle">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {defaultLanguageId !== row.id && (
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && (
                <p className="text-center text-muted py-8">Kayıt bulunamadı</p>
              )}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editId ? "Dil Düzenle" : "Dil Ekle"}</h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1 block text-sm">Ad *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                  <FieldError errors={errors} field="name" />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Kod *</Label>
                  <Input value={code} onChange={(e) => setCode(e.target.value)} required />
                  <FieldError errors={errors} field="code" />
                </div>
                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">Görsel</Label>
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                  <FieldError errors={errors} field="image" />
                </div>
                <RadioGroup
                  label="Görüntüleme Modu"
                  name="display_mode"
                  value={displayMode}
                  onChange={setDisplayMode}
                  options={DISPLAY_MODE_OPTIONS}
                />
                <RadioGroup
                  label="Durum"
                  name="status"
                  value={status}
                  onChange={setStatus}
                  options={STATUS_OPTIONS}
                />
              </div>
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setModalOpen(false);
                    resetForm();
                  }}
                >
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
