"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { toast } from "sonner";
import { adminProductApi } from "@/lib/admin-api";
import { ACTIVITY, ASK, STATUS } from "@/lib/admin-enums";
import { flattenCategories, parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { mapProductToForm, type ProductFormData } from "@/lib/product-form-utils";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";

export type { ProductFormData } from "@/lib/product-form-utils";

const defaultForm = (): ProductFormData => ({
  name: "",
  sku: "",
  product_category_id: "",
  barcode_id: "",
  buying_price: "",
  selling_price: "",
  tax_id: [],
  product_brand_id: "",
  status: STATUS.ACTIVE,
  can_purchasable: ASK.YES,
  show_stock_out: ACTIVITY.ENABLE,
  refundable: ASK.NO,
  maximum_purchase_quantity: "",
  low_stock_quantity_warning: "",
  unit_id: "",
  weight: "",
  tags: "",
  description: "",
});

interface Props {
  productId?: string;
}

export function ProductForm({ productId }: Props) {
  const router = useRouter();
  const isEdit = !!productId;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductFormData>(defaultForm());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [categories, setCategories] = useState<{ id: number; label: string }[]>([]);
  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [units, setUnits] = useState<{ id: number; name: string }[]>([]);
  const [taxes, setTaxes] = useState<{ id: number; name: string }[]>([]);
  const [barcodes, setBarcodes] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    Promise.all([
      adminProductApi.categories(),
      adminProductApi.brands({ order_column: "id", order_type: "asc", paginate: 0 }),
      adminProductApi.units({ order_column: "id", order_type: "asc", paginate: 0 }),
      adminProductApi.taxes({ order_column: "id", order_type: "asc", paginate: 0 }),
      adminProductApi.barcodes({ order_column: "id", order_type: "asc" }),
      isEdit ? adminProductApi.forEdit(productId!) : adminProductApi.generateSku(),
    ])
      .then(([catRes, brandRes, unitRes, taxRes, barcodeRes, extraRes]) => {
        setCategories(flattenCategories(catRes.data as Record<string, unknown>[]));
        setBrands((brandRes.data || []) as { id: number; name: string }[]);
        setUnits((unitRes.data || []) as { id: number; name: string }[]);
        setTaxes((taxRes.data || []) as { id: number; name: string }[]);
        setBarcodes((barcodeRes.data || []) as { id: number; name: string }[]);

        if (isEdit) {
          const p = (extraRes as { data: Record<string, unknown> }).data;
          setForm(mapProductToForm(p));
        } else {
          const skuData = (extraRes as { data: { product_sku?: string; sku?: string } }).data;
          setForm((f) => ({ ...f, sku: skuData.product_sku || skuData.sku || "" }));
        }
      })
      .catch(() => toast.error("Form verileri yüklenemedi"))
      .finally(() => setLoading(false));
  }, [productId, isEdit]);

  const generateSku = async () => {
    try {
      const res = await adminProductApi.generateSku();
      setForm((f) => ({ ...f, sku: res.data.product_sku || res.data.sku || "" }));
    } catch {
      toast.error("SKU oluşturulamadı");
    }
  };

  const toggleTax = (id: number) => {
    setForm((f) => ({
      ...f,
      tax_id: f.tax_id.includes(id) ? f.tax_id.filter((t) => t !== id) : [...f.tax_id, id],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload: Record<string, unknown> = {
      ...form,
      product_category_id: form.product_category_id ? Number(form.product_category_id) : null,
      barcode_id: form.barcode_id ? Number(form.barcode_id) : null,
      product_brand_id: form.product_brand_id ? Number(form.product_brand_id) : null,
      unit_id: form.unit_id ? Number(form.unit_id) : null,
      tax_id: form.tax_id,
      tags: JSON.stringify(form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean).map((text) => ({ text, tiClasses: [] })) : []),
      translations: JSON.stringify([]),
    };
    try {
      if (isEdit) {
        await adminProductApi.update(productId!, payload);
        toast.success("Ürün güncellendi");
      } else {
        await adminProductApi.create(payload);
        toast.success("Ürün oluşturuldu");
      }
      router.push("/admin/products");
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
      <AdminCard title={isEdit ? "Ürün Düzenle" : "Ürün Ekle"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="mb-1 block text-sm">Ad *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <FieldError errors={errors} field="name" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">SKU *</Label>
            <div className="flex gap-2">
              <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="flex-1" />
              <Button type="button" variant="outline" size="icon" onClick={generateSku} title="SKU Oluştur">
                <Shuffle className="h-4 w-4" />
              </Button>
            </div>
            <FieldError errors={errors} field="sku" />
          </div>
          <FormSelect
            label="Kategori"
            required
            value={form.product_category_id}
            onChange={(v) => setForm({ ...form, product_category_id: v })}
            options={categories.map((c) => ({ value: String(c.id), label: c.label }))}
            error={firstFieldError(errors, "product_category_id")}
          />
          <FormSelect
            label="Barkod"
            required
            value={form.barcode_id}
            onChange={(v) => setForm({ ...form, barcode_id: v })}
            options={barcodes.map((b) => ({ value: String(b.id), label: b.name }))}
            error={firstFieldError(errors, "barcode_id")}
          />
          <div>
            <Label className="mb-1 block text-sm">Alış Fiyatı *</Label>
            <Input value={form.buying_price} onChange={(e) => setForm({ ...form, buying_price: e.target.value })} />
            <FieldError errors={errors} field="buying_price" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Satış Fiyatı *</Label>
            <Input value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: e.target.value })} />
            <FieldError errors={errors} field="selling_price" />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-2 block text-sm">Vergiler</Label>
            <div className="flex flex-wrap gap-2">
              {taxes.map((t) => (
                <label key={t.id} className="flex items-center gap-2 text-sm border border-border rounded-lg px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={form.tax_id.includes(t.id)} onChange={() => toggleTax(t.id)} />
                  {t.name}
                </label>
              ))}
            </div>
            <FieldError errors={errors} field="tax_id" />
          </div>
          <FormSelect
            label="Marka"
            value={form.product_brand_id}
            onChange={(v) => setForm({ ...form, product_brand_id: v })}
            options={brands.map((b) => ({ value: String(b.id), label: b.name }))}
            error={firstFieldError(errors, "product_brand_id")}
          />
          <FormSelect
            label="Birim"
            required
            value={form.unit_id}
            onChange={(v) => setForm({ ...form, unit_id: v })}
            options={units.map((u) => ({ value: String(u.id), label: u.name }))}
            error={firstFieldError(errors, "unit_id")}
          />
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
            label="Satın Alınabilir"
            name="can_purchasable"
            required
            value={form.can_purchasable}
            onChange={(v) => setForm({ ...form, can_purchasable: v })}
            options={[
              { value: ASK.YES, label: "Evet" },
              { value: ASK.NO, label: "Hayır" },
            ]}
          />
          <RadioGroup
            label="Stok Bitince Göster"
            name="show_stock_out"
            required
            value={form.show_stock_out}
            onChange={(v) => setForm({ ...form, show_stock_out: v })}
            options={[
              { value: ACTIVITY.ENABLE, label: "Açık" },
              { value: ACTIVITY.DISABLE, label: "Kapalı" },
            ]}
          />
          <RadioGroup
            label="İade Edilebilir"
            name="refundable"
            required
            value={form.refundable}
            onChange={(v) => setForm({ ...form, refundable: v })}
            options={[
              { value: ASK.YES, label: "Evet" },
              { value: ASK.NO, label: "Hayır" },
            ]}
          />
          <div>
            <Label className="mb-1 block text-sm">Maks. Satın Alma Adedi *</Label>
            <Input value={form.maximum_purchase_quantity} onChange={(e) => setForm({ ...form, maximum_purchase_quantity: e.target.value })} />
            <FieldError errors={errors} field="maximum_purchase_quantity" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Düşük Stok Uyarısı *</Label>
            <Input value={form.low_stock_quantity_warning} onChange={(e) => setForm({ ...form, low_stock_quantity_warning: e.target.value })} />
            <FieldError errors={errors} field="low_stock_quantity_warning" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Ağırlık</Label>
            <Input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
            <FieldError errors={errors} field="weight" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Etiketler (virgülle ayırın)</Label>
            <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="etiket1, etiket2" />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-sm">Açıklama</Label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <FieldError errors={errors} field="description" />
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-4 border-t border-border">
          <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>İptal</Button>
        </div>
      </AdminCard>
    </form>
  );
}
