"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminSliderApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { flattenCategories, parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { STATUS, askLabel } from "@/lib/admin-enums";
import { STATUS_OPTIONS } from "@/lib/admin-settings-config";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";
import { getImageUrl } from "@/lib/utils";

type SliderRow = Record<string, unknown> & {
  id: number;
  title: string;
  status: number;
  is_mobile: number;
  link?: string;
  description?: string;
  image?: string;
  images?: Record<string, string>;
  category?: { id: number; option?: string; name?: string } | null;
};

type SliderForm = {
  title: string;
  link: string;
  description: string;
  status: number;
  is_mobile: number;
  category_id: string;
};

const DEFAULT_FORM: SliderForm = {
  title: "",
  link: "",
  description: "",
  status: STATUS.ACTIVE,
  is_mobile: STATUS.INACTIVE,
  category_id: "",
};

const MOBILE_OPTIONS = [
  { value: STATUS.ACTIVE, label: "Evet" },
  { value: STATUS.INACTIVE, label: "Hayır" },
];

export function SlidersPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<SliderRow>({
    fetchFn: adminSliderApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<SliderRow>>,
    defaultParams: { order_column: "id", order_type: "desc" },
  });

  const [categories, setCategories] = useState<{ id: number; label: string }[]>([]);
  const [languages, setLanguages] = useState<{ id: number; code: string }[]>([]);
  const [activeLangImage, setActiveLangImage] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [showRow, setShowRow] = useState<SliderRow | null>(null);
  const [showLang, setShowLang] = useState<string>("default");
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [existingImages, setExistingImages] = useState<Record<string, string>>({});
  const [imageFiles, setImageFiles] = useState<Record<string, File | null>>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    Promise.all([adminSliderApi.categories(), adminSliderApi.languages()])
      .then(([catRes, langRes]) => {
        setCategories(flattenCategories((catRes.data || []) as Record<string, unknown>[]));
        const langs = ((langRes.data || []) as Record<string, unknown>[]).map((l) => ({
          id: Number(l.id),
          code: String(l.code || "").toLowerCase(),
        }));
        setLanguages(langs);
        if (langs.length > 0) setActiveLangImage(langs[0].id);
      })
      .catch(() => {
        // non-blocking
      });
  }, []);

  const resetModal = () => {
    setEditId(null);
    setForm(DEFAULT_FORM);
    setExistingImages({});
    setImageFiles({});
    setErrors({});
  };

  const openCreate = () => {
    resetModal();
    setModalOpen(true);
  };

  const openEdit = (row: SliderRow) => {
    setEditId(row.id);
    setForm({
      title: String(row.title ?? ""),
      link: row.link ? String(row.link) : "",
      description: String(row.description ?? ""),
      status: Number(row.status ?? STATUS.ACTIVE),
      is_mobile: Number(row.is_mobile ?? STATUS.INACTIVE),
      category_id: row.category?.id ? String(row.category.id) : "",
    });
    setExistingImages((row.images as Record<string, string>) || {});
    setImageFiles({});
    setErrors({});
    setModalOpen(true);
  };

  const openShow = async (row: SliderRow) => {
    try {
      const res = await adminSliderApi.show(row.id);
      const data = (res.data || row) as SliderRow;
      setShowRow(data);
      const imgs = data.images || {};
      const langKeys = Object.keys(imgs).filter((k) => k !== "default");
      setShowLang(langKeys[0] || "default");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleImageChange = (key: string, file: File | null) => {
    setImageFiles((prev) => ({ ...prev, [key]: file }));
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("link", form.link);
    fd.append("description", form.description);
    fd.append("status", String(form.status));
    fd.append("is_mobile", String(form.is_mobile));
    if (form.category_id) fd.append("category_id", form.category_id);
    if (imageFiles.default) fd.append("image", imageFiles.default);
    languages.forEach((lang) => {
      const file = imageFiles[lang.code];
      if (file) fd.append(`image_${lang.code}`, file);
    });
    return fd;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const fd = buildFormData();
      if (editId) {
        await adminSliderApi.update(editId, fd);
        toast.success("Slider güncellendi");
      } else {
        if (!imageFiles.default) {
          setErrors({ image: ["Görsel zorunludur"] });
          setSaving(false);
          return;
        }
        await adminSliderApi.create(fd);
        toast.success("Slider eklendi");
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
    if (!confirm("Bu slider'ı silmek istediğinize emin misiniz?")) return;
    try {
      await adminSliderApi.delete(id);
      toast.success("Slider silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const previewUrl = (key: string) => {
    if (imageFiles[key]) return URL.createObjectURL(imageFiles[key]!);
    if (key === "default") return existingImages.default || "";
    return existingImages[key] || "";
  };

  return (
    <>
      <AdminCard
        title="Sliderlar"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Slider Ekle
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
                    <th className="pb-3 font-medium">Başlık</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Mobil</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium">{row.title}</td>
                      <td className="py-3">
                        <StatusBadge status={Number(row.status)} />
                      </td>
                      <td className="py-3">
                        <StatusBadge
                          status={Number(row.is_mobile)}
                          labels={{ [STATUS.ACTIVE]: "Evet", [STATUS.INACTIVE]: "Hayır" }}
                        />
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openShow(row)}>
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
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Slider Düzenle" : "Slider Ekle"}
            </h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">Başlık *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                  <FieldError errors={errors} field="title" />
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">Link</Label>
                  <Input
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                  <FieldError errors={errors} field="link" />
                </div>

                <div className="sm:col-span-2">
                  <FormSelect
                    label="Kategori"
                    required
                    value={form.category_id}
                    onChange={(v) => setForm({ ...form, category_id: v })}
                    options={categories.map((c) => ({ value: c.id, label: c.label }))}
                    error={errors.category_id?.[0]}
                  />
                </div>

                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">
                    Görsel (1126×400) — Varsayılan {!editId && "*"}
                  </Label>
                  {previewUrl("default") && (
                    <Image
                      src={getImageUrl(previewUrl("default"))}
                      alt=""
                      width={200}
                      height={72}
                      className="h-16 w-auto rounded border object-cover mb-2"
                      unoptimized
                    />
                  )}
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={(e) => handleImageChange("default", e.target.files?.[0] || null)}
                  />
                  <FieldError errors={errors} field="image" />
                </div>

                {languages.length > 0 && (
                  <div className="sm:col-span-2 rounded-lg border border-border bg-surface p-4">
                    <h4 className="text-sm font-semibold mb-3">Dil Görselleri</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {languages.map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => setActiveLangImage(lang.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                            activeLangImage === lang.id
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-muted border-border hover:bg-surface"
                          }`}
                        >
                          {lang.code.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    {languages.map((lang) =>
                      activeLangImage === lang.id ? (
                        <div key={lang.id}>
                          {previewUrl(lang.code) && (
                            <Image
                              src={getImageUrl(previewUrl(lang.code))}
                              alt=""
                              width={200}
                              height={72}
                              className="h-16 w-auto rounded border object-cover mb-2"
                              unoptimized
                            />
                          )}
                          <Input
                            type="file"
                            accept="image/png,image/jpeg,image/jpg"
                            onChange={(e) =>
                              handleImageChange(lang.code, e.target.files?.[0] || null)
                            }
                          />
                          <p className="text-xs text-muted mt-1">
                            Boş bırakılırsa varsayılan görsel kullanılır
                          </p>
                        </div>
                      ) : null,
                    )}
                  </div>
                )}

                <RadioGroup
                  label="Durum"
                  name="status"
                  required
                  value={form.status}
                  onChange={(v) => setForm({ ...form, status: v })}
                  options={STATUS_OPTIONS}
                />

                <RadioGroup
                  label="Mobil"
                  name="is_mobile"
                  required
                  value={form.is_mobile}
                  onChange={(v) => setForm({ ...form, is_mobile: v })}
                  options={MOBILE_OPTIONS}
                />

                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">Açıklama</Label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full min-h-[80px] rounded-lg border border-border px-3 py-2 text-sm"
                  />
                  <FieldError errors={errors} field="description" />
                </div>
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
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Slider Detayı</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Image
                  src={getImageUrl(showRow.images?.default || showRow.image)}
                  alt={showRow.title}
                  width={400}
                  height={160}
                  className="w-full rounded-lg border object-cover"
                  unoptimized
                />
                {showRow.images && Object.keys(showRow.images).filter((k) => k !== "default").length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {Object.keys(showRow.images)
                        .filter((k) => k !== "default")
                        .map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setShowLang(code)}
                            className={`px-2 py-1 text-xs rounded border ${
                              showLang === code ? "bg-primary text-white border-primary" : "border-border"
                            }`}
                          >
                            {code.toUpperCase()}
                          </button>
                        ))}
                    </div>
                    {showLang !== "default" && showRow.images[showLang] && (
                      <Image
                        src={getImageUrl(showRow.images[showLang])}
                        alt=""
                        width={400}
                        height={160}
                        className="w-full rounded-lg border object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                )}
              </div>
              <div>
                <h4 className="text-lg font-medium capitalize mb-2">{showRow.title}</h4>
                {showRow.link && <p className="text-sm text-muted mb-2 break-all">{showRow.link}</p>}
                <div className="mb-3">
                  <StatusBadge status={Number(showRow.status)} />
                </div>
                <p className="text-sm text-muted mb-2">
                  Mobil: {askLabel(Number(showRow.is_mobile))}
                </p>
                {showRow.description && (
                  <p className="text-sm text-muted">{showRow.description}</p>
                )}
              </div>
            </div>
            <Button className="mt-6" variant="outline" onClick={() => setShowRow(null)}>
              Kapat
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
