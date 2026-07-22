"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Download, Upload, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { adminProductAttributeApi, adminProductAttributeOptionApi, downloadBlob } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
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
import { SettingsCsvImportModal } from "@/components/admin/settings/settings-csv-import-modal";

type Row = Record<string, unknown> & { id: number; name: string; translations?: TranslationItem[] };

export function ProductAttributeOptionsPage({ attributeId }: { attributeId: string }) {
  const [attribute, setAttribute] = useState<Record<string, unknown> | null>(null);
  const [attributeLoading, setAttributeLoading] = useState(true);

  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<Row>({
    fetchFn: ((params) =>
      adminProductAttributeOptionApi.list(attributeId, params)) as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<Row>>,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [translations, setTranslations] = useState<TranslationForm>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminProductAttributeApi
      .show(attributeId)
      .then((res) => setAttribute(res.data))
      .catch(() => toast.error("Özellik yüklenemedi"))
      .finally(() => setAttributeLoading(false));
  }, [attributeId]);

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
    const payload: Record<string, unknown> = { name };
    const trans = buildTranslationsPayload(translations);
    if (trans !== "[]") payload.translations = trans;

    try {
      if (editId) {
        await adminProductAttributeOptionApi.update(attributeId, editId, payload);
        toast.success("Seçenek güncellendi");
      } else {
        await adminProductAttributeOptionApi.create(attributeId, payload);
        toast.success("Seçenek eklendi");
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
    if (!confirm("Bu seçeneği silmek istediğinize emin misiniz?")) return;
    try {
      await adminProductAttributeOptionApi.delete(attributeId, id);
      toast.success("Seçenek silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminProductAttributeOptionApi.export(attributeId);
      downloadBlob(res, "ProductAttributeOptions.csv");
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  if (attributeLoading) return <PageLoader />;

  const attributeName = String(attribute?.name || `#${attributeId}`);

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Ürün Özellikleri", href: "/admin/settings/product-attributes" },
        { label: attributeName },
      ]} />

      <div className="mb-4">
        <Link href="/admin/settings/product-attributes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" /> Listeye Dön
          </Button>
        </Link>
      </div>

      <AdminCard
        title={`Seçenekler — ${attributeName}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4 mr-1" /> İçe Aktar
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Seçenek Ekle
            </Button>
          </>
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
                      <td className="py-3 font-medium capitalize">{row.name}</td>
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
              {items.length === 0 && <p className="text-center text-muted py-8">Seçenek bulunamadı</p>}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editId ? "Seçenek Düzenle" : "Seçenek Ekle"}</h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="mb-1 block text-sm">Ad *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                  <FieldError errors={errors} field="name" />
                </div>
                <SettingsTranslationsFields
                  value={translations}
                  onChange={setTranslations}
                  placeholder={name}
                />
              </div>
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>İptal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SettingsCsvImportModal
        open={importOpen}
        title={`Seçenekler — ${attributeName}`}
        onClose={() => setImportOpen(false)}
        onImport={async (fd) => {
          await adminProductAttributeOptionApi.import(attributeId, fd);
          reload();
        }}
        onDownloadSample={async () => {
          const res = await adminProductAttributeOptionApi.downloadSample(attributeId);
          downloadBlob(res, "ProductAttributeOptionsSample.csv");
        }}
      />
    </div>
  );
}
