"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminMenuSectionApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/admin/forms/form-fields";
import {
  SettingsTranslationsFields,
  buildTranslationsPayload,
  mapTranslationsToForm,
  type TranslationForm,
  type TranslationItem,
} from "@/components/admin/settings/settings-translations-fields";

type Row = Record<string, unknown> & { id: number; name: string; translations?: TranslationItem[] };

export function MenuSectionsPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<Row>({
    fetchFn: adminMenuSectionApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<Row>>,
    defaultParams: { order_column: "id", order_type: "asc" },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [translations, setTranslations] = useState<TranslationForm>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const openCreate = () => {
    setEditId(null);
    setName("");
    setTranslations({});
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: Row) => {
    setEditId(row.id);
    setName(String(row.name || ""));
    const langIds = (row.translations || []).map((t) => Number(t.language_id));
    setTranslations(mapTranslationsToForm(row.translations, langIds));
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const fd = new FormData();
    fd.append("name", name);
    const trans = buildTranslationsPayload(translations);
    if (trans !== "[]") fd.append("translations", trans);
    if (editId) fd.append("_method", "PUT");

    try {
      if (editId) {
        await adminMenuSectionApi.update(editId, fd);
        toast.success("Menü bölümü güncellendi");
      } else {
        await adminMenuSectionApi.create(fd);
        toast.success("Menü bölümü eklendi");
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
    if (!confirm("Bu menü bölümünü silmek istediğinize emin misiniz?")) return;
    try {
      await adminMenuSectionApi.delete(id);
      toast.success("Menü bölümü silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Menü Bölümleri"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Menü Bölümü Ekle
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
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium">{row.name}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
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
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Menü Bölümü Düzenle" : "Menü Bölümü Ekle"}
            </h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="mb-1 block text-sm">Ad *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                  <FieldError errors={errors} field="name" />
                </div>
                <SettingsTranslationsFields
                  value={translations}
                  onChange={setTranslations}
                  placeholder={name}
                />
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
