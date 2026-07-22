"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { adminPromotionApi, adminProductApi } from "@/lib/admin-api";
import { STATUS } from "@/lib/admin-enums";
import { flattenCategories, parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";

interface Props {
  promotionId?: string;
}

export function PromotionForm({ promotionId }: Props) {
  const router = useRouter();
  const isEdit = !!promotionId;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ id: number; label: string }[]>([]);
  const [pages, setPages] = useState<{ id: number; title: string }[]>([]);
  const [form, setForm] = useState<{
    name: string;
    type: number;
    status: number;
    page_id: string;
    category_id: string;
    order: string;
  }>({
    name: "",
    type: 5,
    status: STATUS.ACTIVE,
    page_id: "",
    category_id: "",
    order: "99",
  });

  useEffect(() => {
    Promise.all([
      adminProductApi.categories(),
      adminPromotionApi.pages(),
      isEdit ? adminPromotionApi.show(promotionId!) : Promise.resolve(null),
    ])
      .then(([catRes, pageRes, showRes]) => {
        setCategories(flattenCategories(catRes.data as Record<string, unknown>[]));
        setPages((pageRes.data || []) as { id: number; title: string }[]);
        if (isEdit && showRes) {
          const p = showRes.data as Record<string, unknown>;
          setForm({
            name: String(p.name || ""),
            type: Number(p.type ?? 5),
            status: Number(p.status ?? STATUS.ACTIVE),
            page_id: p.page_id ? String(p.page_id) : "",
            category_id: p.category_id ? String(p.category_id) : "",
            order: String(p.order ?? 99),
          });
          if (p.cover) setPreview(getImageUrl(String(p.cover)));
        }
      })
      .catch(() => toast.error("Form verileri yüklenemedi"))
      .finally(() => setLoading(false));
  }, [promotionId, isEdit]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("type", String(form.type));
    fd.append("status", String(form.status));
    fd.append("order", form.order || "99");
    if (form.page_id) fd.append("page_id", form.page_id);
    if (form.category_id) fd.append("category_id", form.category_id);
    if (image) fd.append("image", image);

    try {
      if (isEdit) {
        await adminPromotionApi.update(promotionId!, fd);
        toast.success("Kampanya güncellendi");
        router.push(`/admin/promotions/show/${promotionId}`);
      } else {
        const res = await adminPromotionApi.create(fd);
        toast.success("Kampanya oluşturuldu");
        const id = (res as { data?: { id?: number } }).data?.id;
        router.push(id ? `/admin/promotions/show/${id}` : "/admin/promotions");
      }
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <form onSubmit={handleSubmit}>
      <AdminCard title={isEdit ? "Kampanya Düzenle" : "Kampanya Ekle"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-sm">Ad *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <FieldError errors={errors} field="name" />
          </div>
          <FormSelect
            label="Sayfa"
            value={form.page_id}
            onChange={(v) => setForm({ ...form, page_id: v })}
            options={pages.map((p) => ({ value: p.id, label: p.title }))}
            error={firstFieldError(errors, "page_id")}
          />
          <FormSelect
            label="Kategori"
            required
            value={form.category_id}
            onChange={(v) => setForm({ ...form, category_id: v })}
            options={categories.map((c) => ({ value: c.id, label: c.label }))}
            error={firstFieldError(errors, "category_id")}
          />
          <div>
            <Label className="mb-1 block text-sm">Sıra</Label>
            <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            <FieldError errors={errors} field="order" />
          </div>
          <RadioGroup
            label="Durum"
            name="status"
            required
            value={form.status}
            onChange={(v) => setForm({ ...form, status: v })}
            options={[
              { value: STATUS.ACTIVE, label: "Aktif" },
              { value: STATUS.INACTIVE, label: "Pasif" },
            ]}
          />
          <RadioGroup
            label="Tip"
            name="type"
            required
            value={form.type}
            onChange={(v) => setForm({ ...form, type: v })}
            options={[
              { value: 5, label: "Küçük" },
              { value: 10, label: "Büyük" },
            ]}
          />
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-sm">{isEdit ? "Görsel (değiştirmek için seçin)" : "Görsel *"} (548x140)</Label>
            {preview && (
              <div className="relative w-full max-w-md h-32 mb-3 rounded-lg overflow-hidden border border-border">
                <Image src={preview} alt="" fill className="object-cover" />
              </div>
            )}
            <Input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleImage} />
            <FieldError errors={errors} field="image" />
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-4 border-t border-border">
          <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/promotions")}>İptal</Button>
        </div>
      </AdminCard>
    </form>
  );
}
