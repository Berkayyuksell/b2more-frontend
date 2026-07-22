"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Eye, Pencil, Plus, Trash2, Download, Upload, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { adminProductCategoryApi, adminProductApi, downloadBlob } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { STATUS } from "@/lib/admin-enums";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/admin/forms/form-fields";

type CategoryRow = Record<string, unknown> & {
  id: number;
  name: string;
  parent_category?: string | null;
  parent_id?: number;
  status: number;
  limit_status?: number;
  order?: number;
  description?: string;
  cover?: string;
  lang_images?: Array<{ language_id: number; cover: string }>;
  translations?: Array<{
    language_id: number;
    language_code?: string;
    name?: string;
    description?: string;
  }>;
};

type DepthTreeItem = { id: number; option: string };
type TranslationForm = Record<number, { name: string; description: string }>;
type LangImageState = {
  savedUrl: string | null;
  previewUrl: string | null;
  file: File | null;
  hasNew: boolean;
};

type CategoryForm = {
  name: string;
  description: string;
  parent_id: string | number;
  status: number;
  limit_status: number;
  order: number;
};

const DEFAULT_FORM: CategoryForm = {
  name: "",
  description: "",
  parent_id: "" as string | number,
  status: STATUS.ACTIVE,
  limit_status: STATUS.INACTIVE,
  order: 99,
};

function StatusBadge({ status }: { status: number }) {
  const active = status === STATUS.ACTIVE;
  return (
    <span
      className={`px-2 py-0.5 rounded text-xs font-medium ${
        active ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
      }`}
    >
      {active ? "Aktif" : "Pasif"}
    </span>
  );
}

function buildTranslationsPayload(forms: TranslationForm): string {
  const arr = Object.entries(forms)
    .filter(([, v]) => v.name.trim() || v.description.trim())
    .map(([languageId, v]) => ({
      language_id: Number(languageId),
      name: v.name.trim(),
      description: v.description.trim(),
    }));
  return JSON.stringify(arr);
}

function mapTranslationsToForm(
  translations: CategoryRow["translations"],
  languageIds: number[],
): TranslationForm {
  const forms: TranslationForm = {};
  languageIds.forEach((id) => {
    const existing = translations?.find((t) => Number(t.language_id) === id);
    forms[id] = {
      name: existing?.name || "",
      description: existing?.description || "",
    };
  });
  return forms;
}

export function ProductCategoriesPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<CategoryRow>({
    fetchFn: adminProductCategoryApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<CategoryRow>>,
    defaultParams: { order_column: "order", order_type: "asc" },
  });

  const [depthTree, setDepthTree] = useState<DepthTreeItem[]>([]);
  const [languages, setLanguages] = useState<{ id: number; code: string }[]>([]);
  const [activeTransLang, setActiveTransLang] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [showRow, setShowRow] = useState<CategoryRow | null>(null);
  const [excelImportOpen, setExcelImportOpen] = useState(false);
  const [csvImportOpen, setCsvImportOpen] = useState(false);

  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [translations, setTranslations] = useState<TranslationForm>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [mainCoverUrl, setMainCoverUrl] = useState("");
  const [langImageStates, setLangImageStates] = useState<Record<number, LangImageState>>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const imageRef = useRef<HTMLInputElement>(null);
  const excelFileRef = useRef<HTMLInputElement>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);
  const langImageRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    adminProductCategoryApi.depthTree().then((res) => {
      setDepthTree((res.data || []) as DepthTreeItem[]);
    }).catch(() => {});
    adminProductApi.languages().then((res) => {
      const langs = (res.data || [])
        .map((l) => ({ id: Number(l.id), code: String(l.code || "") }))
        .filter((l) => l.code.toLowerCase() !== "tr");
      setLanguages(langs);
      if (langs.length > 0) setActiveTransLang(langs[0].id);
    }).catch(() => {});
  }, []);

  const initLangImageStates = (row: CategoryRow) => {
    const langImages = Array.isArray(row.lang_images) ? row.lang_images : [];
    const states: Record<number, LangImageState> = {};
    languages.forEach((lang) => {
      const existing = langImages.find((i) => i.language_id === lang.id);
      states[lang.id] = {
        savedUrl: existing?.cover || null,
        previewUrl: null,
        file: null,
        hasNew: false,
      };
    });
    setLangImageStates(states);
    setMainCoverUrl(String(row.cover || ""));
  };

  const openCreate = () => {
    setEditId(null);
    setForm(DEFAULT_FORM);
    setTranslations({});
    setImageFile(null);
    setMainCoverUrl("");
    setLangImageStates({});
    setErrors({});
    if (imageRef.current) imageRef.current.value = "";
    setModalOpen(true);
  };

  const openEdit = (row: CategoryRow) => {
    setEditId(row.id);
    setForm({
      name: String(row.name || ""),
      description: String(row.description || ""),
      parent_id: row.parent_id && Number(row.parent_id) !== 0 ? Number(row.parent_id) : "",
      status: Number(row.status) || STATUS.ACTIVE,
      limit_status: Number(row.limit_status) || STATUS.INACTIVE,
      order: Number(row.order) || 99,
    });
    const langIds = languages.map((l) => l.id);
    setTranslations(mapTranslationsToForm(row.translations, langIds));
    setImageFile(null);
    initLangImageStates(row);
    setErrors({});
    if (imageRef.current) imageRef.current.value = "";
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("parent_id", form.parent_id === "" || form.parent_id == null ? "NULL" : String(form.parent_id));
    fd.append("status", String(form.status));
    fd.append("limit_status", String(form.limit_status));
    fd.append("description", form.description);
    fd.append("order", String(form.order || 99));
    if (imageFile) fd.append("image", imageFile);

    const transPayload = buildTranslationsPayload(translations);
    if (transPayload !== "[]") fd.append("translations", transPayload);

    try {
      if (editId) {
        await adminProductCategoryApi.update(editId, fd);
        toast.success("Kategori güncellendi");
      } else {
        await adminProductCategoryApi.create(fd);
        toast.success("Kategori eklendi");
      }
      setModalOpen(false);
      reload();
      adminProductCategoryApi.depthTree().then((res) => {
        setDepthTree((res.data || []) as DepthTreeItem[]);
      }).catch(() => {});
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) return;
    try {
      await adminProductCategoryApi.delete(id);
      toast.success("Kategori silindi");
      reload();
      adminProductCategoryApi.depthTree().then((res) => {
        setDepthTree((res.data || []) as DepthTreeItem[]);
      }).catch(() => {});
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminProductCategoryApi.export({
        paginate: 1,
        order_column: "order",
        order_type: "asc",
      });
      downloadBlob(res, "ProductCategory.xlsx");
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  const handleExcelImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = excelFileRef.current?.files?.[0];
    if (!file) {
      toast.error("Dosya seçin");
      return;
    }
    const fd = new FormData();
    fd.append("file", file);
    try {
      await adminProductCategoryApi.import(fd);
      toast.success("İçe aktarma tamamlandı");
      setExcelImportOpen(false);
      if (excelFileRef.current) excelFileRef.current.value = "";
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleCsvImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = csvFileRef.current?.files?.[0];
    if (!file) {
      toast.error("Dosya seçin");
      return;
    }
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = (await adminProductCategoryApi.importTranslations(fd)) as {
        data?: { updated?: number };
      };
      const updated = (res.data as { updated?: number })?.updated ?? 0;
      toast.success(`${updated} çeviri güncellendi`);
      setCsvImportOpen(false);
      if (csvFileRef.current) csvFileRef.current.value = "";
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const langImagePreview = (langId: number) => {
    const state = langImageStates[langId];
    if (!state) return mainCoverUrl;
    return state.previewUrl || state.savedUrl || mainCoverUrl;
  };

  const saveLangImage = async (langId: number) => {
    if (!editId) return;
    const state = langImageStates[langId];
    if (!state?.file) return;

    const fd = new FormData();
    fd.append("language_id", String(langId));
    fd.append("image", state.file);

    try {
      const res = (await adminProductCategoryApi.changeLangImage(editId, fd)) as {
        data?: CategoryRow;
      };
      toast.success("Görsel güncellendi");
      const updated = (res.data as CategoryRow)?.lang_images?.find((i) => i.language_id === langId);
      setLangImageStates((prev) => ({
        ...prev,
        [langId]: {
          savedUrl: updated?.cover || state.previewUrl,
          previewUrl: null,
          file: null,
          hasNew: false,
        },
      }));
      if (langImageRefs.current[langId]) langImageRefs.current[langId]!.value = "";
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Ürün Kategorileri"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => adminProductCategoryApi.downloadSample().then((r) => downloadBlob(r, "ProductCategorySample.xlsx")).catch(() => toast.error("Örnek dosya indirilemedi"))}>
              <FileSpreadsheet className="h-4 w-4 mr-1" /> Örnek
            </Button>
            <Button variant="outline" size="sm" onClick={() => setExcelImportOpen(true)}>
              <Upload className="h-4 w-4 mr-1" /> Excel İçe Aktar
            </Button>
            <Button variant="outline" size="sm" onClick={() => adminProductCategoryApi.exportTranslations().then((r) => downloadBlob(r, "category-translations.csv")).catch(() => toast.error("Dışa aktarma başarısız"))}>
              CSV Dışa Aktar
            </Button>
            <Button variant="outline" size="sm" onClick={() => adminProductCategoryApi.downloadTranslationSample().then((r) => downloadBlob(r, "category-translations-sample.csv")).catch(() => toast.error("Örnek indirilemedi"))}>
              CSV Örnek
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCsvImportOpen(true)}>
              CSV İçe Aktar
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Kategori Ekle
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
                    <th className="pb-3 font-medium">Üst Kategori</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Sıra</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium capitalize">{row.name}</td>
                      <td className="py-3 text-muted">{String(row.parent_category || "-")}</td>
                      <td className="py-3">
                        <StatusBadge status={Number(row.status)} />
                      </td>
                      <td className="py-3">{Number(row.order ?? 0)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setShowRow(row)} title="Görüntüle">
                            <Eye className="h-4 w-4" />
                          </Button>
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
              {items.length === 0 && <p className="text-center text-muted py-8">Kayıt bulunamadı</p>}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Kategori Düzenle" : "Kategori Ekle"}
            </h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label className="mb-1 block">Ad *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className={errors.name ? "border-danger" : ""}
                  />
                  <FieldError errors={errors} field="name" />
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block">Üst Kategori</Label>
                  <select
                    value={form.parent_id}
                    onChange={(e) => setForm((f) => ({ ...f, parent_id: e.target.value }))}
                    className="w-full h-11 rounded-lg border border-border px-3 text-sm"
                  >
                    <option value="">—</option>
                    {depthTree
                      .filter((item) => item.id !== editId)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.option}
                        </option>
                      ))}
                  </select>
                  <FieldError errors={errors} field="parent_id" />
                </div>

                <div>
                  <Label className="mb-2 block">Durum *</Label>
                  <div className="flex gap-4">
                    {[STATUS.ACTIVE, STATUS.INACTIVE].map((val) => (
                      <label key={val} className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          checked={form.status === val}
                          onChange={() => setForm((f) => ({ ...f, status: val }))}
                        />
                        {val === STATUS.ACTIVE ? "Aktif" : "Pasif"}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Limit Durumu *</Label>
                  <div className="flex gap-4">
                    {[STATUS.ACTIVE, STATUS.INACTIVE].map((val) => (
                      <label key={val} className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          checked={form.limit_status === val}
                          onChange={() => setForm((f) => ({ ...f, limit_status: val }))}
                        />
                        {val === STATUS.ACTIVE ? "Aktif" : "Pasif"}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block">Sıra</Label>
                  <Input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
                  />
                  <FieldError errors={errors} field="order" />
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block">Görsel (640×960)</Label>
                  <input
                    ref={imageRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="w-full text-sm"
                  />
                  <FieldError errors={errors} field="image" />
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block">Açıklama</Label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full min-h-[100px] rounded-lg border border-border p-3 text-sm"
                  />
                  <FieldError errors={errors} field="description" />
                </div>

                {languages.length > 0 && (
                  <div className="sm:col-span-2 rounded-lg border border-border bg-surface/40 p-4">
                    <h4 className="text-sm font-semibold mb-3">Çeviriler</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {languages.map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => setActiveTransLang(lang.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                            activeTransLang === lang.id
                              ? "bg-primary text-white border-primary"
                              : "bg-white border-border"
                          }`}
                        >
                          {lang.code.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    {activeTransLang != null && (
                      <div className="space-y-3">
                        <div>
                          <Label className="mb-1 block">Ad</Label>
                          <Input
                            value={translations[activeTransLang]?.name || ""}
                            onChange={(e) =>
                              setTranslations((prev) => ({
                                ...prev,
                                [activeTransLang]: {
                                  ...prev[activeTransLang],
                                  name: e.target.value,
                                  description: prev[activeTransLang]?.description || "",
                                },
                              }))
                            }
                            placeholder={form.name}
                          />
                        </div>
                        <div>
                          <Label className="mb-1 block">Açıklama</Label>
                          <textarea
                            value={translations[activeTransLang]?.description || ""}
                            onChange={(e) =>
                              setTranslations((prev) => ({
                                ...prev,
                                [activeTransLang]: {
                                  name: prev[activeTransLang]?.name || "",
                                  description: e.target.value,
                                },
                              }))
                            }
                            placeholder={form.description}
                            className="w-full min-h-[80px] rounded-lg border border-border p-3 text-sm"
                          />
                        </div>
                        {editId && (
                          <div>
                            <Label className="mb-2 block">Dil Görseli</Label>
                            <div className="flex flex-col sm:flex-row gap-4 items-start">
                              {langImagePreview(activeTransLang) && (
                                <Image
                                  src={langImagePreview(activeTransLang)}
                                  alt=""
                                  width={128}
                                  height={128}
                                  className="w-32 max-h-48 object-cover rounded border"
                                  unoptimized
                                />
                              )}
                              <div className="flex flex-col gap-2">
                                <input
                                  ref={(el) => {
                                    langImageRefs.current[activeTransLang] = el;
                                  }}
                                  type="file"
                                  accept="image/png,image/jpeg,image/jpg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    setLangImageStates((prev) => ({
                                      ...prev,
                                      [activeTransLang]: {
                                        ...prev[activeTransLang],
                                        file,
                                        previewUrl: URL.createObjectURL(file),
                                        hasNew: true,
                                      },
                                    }));
                                  }}
                                  className="text-sm"
                                />
                                {langImageStates[activeTransLang]?.hasNew && (
                                  <Button type="button" size="sm" onClick={() => saveLangImage(activeTransLang)}>
                                    Görseli Kaydet
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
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

      {showRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Kategori Detayı</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {showRow.cover && (
                <div className="relative w-full aspect-[2/3] max-w-[200px] rounded-lg overflow-hidden border">
                  <Image src={String(showRow.cover)} alt="" fill className="object-cover" unoptimized />
                </div>
              )}
              <div>
                <h4 className="font-semibold text-lg capitalize mb-2">{showRow.name}</h4>
                <StatusBadge status={Number(showRow.status)} />
                {showRow.description && (
                  <p className="text-sm text-muted mt-4">{String(showRow.description)}</p>
                )}
              </div>
            </div>
            <Button className="mt-6" variant="outline" onClick={() => setShowRow(null)}>
              Kapat
            </Button>
          </div>
        </div>
      )}

      {excelImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Excel İçe Aktar</h3>
            <form onSubmit={handleExcelImport}>
              <input ref={excelFileRef} type="file" accept=".xlsx,.xls" className="w-full text-sm mb-4" />
              <div className="flex gap-2">
                <Button type="submit">Yükle</Button>
                <Button type="button" variant="outline" onClick={() => setExcelImportOpen(false)}>İptal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {csvImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Çeviri CSV İçe Aktar</h3>
            <form onSubmit={handleCsvImport}>
              <input ref={csvFileRef} type="file" accept=".csv,.txt" className="w-full text-sm mb-4" />
              <div className="flex gap-2">
                <Button type="submit">Yükle</Button>
                <Button type="button" variant="outline" onClick={() => setCsvImportOpen(false)}>İptal</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
