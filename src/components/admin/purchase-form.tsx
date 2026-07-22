"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminProductApi, adminPurchaseApi, adminSupplierApi } from "@/lib/admin-api";
import { PURCHASE_STATUS } from "@/lib/admin-enums";
import { parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import {
  buildLineItem,
  purchaseLinesFromEdit,
  recalcLineQuantity,
  type PurchaseLineItem,
} from "@/lib/purchase-utils";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect } from "@/components/admin/forms/form-fields";
import {
  PurchaseProductModal,
  usePurchaseTotals,
  type DraftProduct,
} from "@/components/admin/purchase-product-modal";

interface Props {
  purchaseId?: string;
}

export function PurchaseForm({ purchaseId }: Props) {
  const router = useRouter();
  const isEdit = !!purchaseId;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [products, setProducts] = useState<Record<string, unknown>[]>([]);
  const [taxes, setTaxes] = useState<{ id: number; name: string; tax_rate: number }[]>([]);
  const [lines, setLines] = useState<PurchaseLineItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<DraftProduct>({
    name: "",
    quantity: 1,
    tax_id: [],
    price: 0,
    discount: 0,
    variation_id: 0,
    variation_names: "",
    product_id: 0,
    is_variation: false,
    sku: "",
    mode: "add",
  });
  const [form, setForm] = useState({
    supplier_id: "",
    date: "",
    reference_no: "",
    status: "",
    note: "",
  });

  const totals = usePurchaseTotals(lines);

  useEffect(() => {
    Promise.all([
      adminSupplierApi.list(),
      adminProductApi.purchasableProducts(),
      adminProductApi.taxes({ order_column: "id", order_type: "asc", paginate: 0 }),
      isEdit ? adminPurchaseApi.edit(purchaseId!) : Promise.resolve(null),
    ])
      .then(([supRes, prodRes, taxRes, editRes]) => {
        setSuppliers((supRes.data || []) as { id: number; name: string }[]);
        setProducts(prodRes.data || []);
        setTaxes((taxRes.data || []) as { id: number; name: string; tax_rate: number }[]);

        if (isEdit && editRes) {
          const p = editRes.data as Record<string, unknown>;
          setForm({
            supplier_id: String(p.supplier_id || ""),
            date: String(p.date || ""),
            reference_no: String(p.reference_no || ""),
            status: String(p.status || ""),
            note: p.note != null ? String(p.note) : "",
          });
          const prods = (p.products as Record<string, unknown>[]) || [];
          setLines(purchaseLinesFromEdit(prods));
        } else {
          const now = new Date();
          const pad = (n: number) => String(n).padStart(2, "0");
          setForm((f) => ({
            ...f,
            date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:00`,
            status: String(5),
          }));
        }
      })
      .catch(() => toast.error("Form verileri yüklenemedi"))
      .finally(() => setLoading(false));
  }, [purchaseId, isEdit]);

  const openProductModal = (product: Record<string, unknown>, mode: "add" | "edit", index?: number) => {
    const taxesOnProduct = (product.taxes as number[]) || [];
    setDraft({
      name: String(product.name || ""),
      quantity: 1,
      tax_id: taxesOnProduct,
      price: Number(product.buying_price || 0),
      discount: 0,
      variation_id: 0,
      variation_names: "",
      product_id: Number(product.id),
      is_variation: !!product.is_variation,
      sku: String(product.sku || ""),
      mode,
    });
    setEditIndex(index ?? null);
    setModalOpen(true);
  };

  const handleProductSelect = (id: string) => {
    setSelectedProductId(id);
    const product = products.find((p) => String(p.id) === id);
    if (!product) return;
    if (product.is_variation) {
      openProductModal(product, "add");
    } else {
      setLines((prev) => {
        const exist = prev.find((p) => p.product_id === Number(product.id) && p.variation_id === 0);
        const built = buildLineItem(
          {
            name: String(product.name),
            quantity: 1,
            tax_id: (product.taxes as number[]) || [],
            price: Number(product.buying_price || 0),
            discount: 0,
            variation_id: 0,
            variation_names: "",
            product_id: Number(product.id),
            is_variation: false,
            sku: String(product.sku || ""),
            mode: "add",
          },
          taxes,
          exist?.quantity || 0
        );
        if (exist) {
          return prev.map((p) =>
            p.product_id === built.product_id && p.variation_id === 0 ? built : p
          );
        }
        return [...prev, built];
      });
      setSelectedProductId("");
    }
  };

  const handleModalSubmit = (item: DraftProduct) => {
    const oldQty =
      item.mode === "edit" && editIndex !== null
        ? 0
        : lines.find((p) => p.product_id === item.product_id && p.variation_id === item.variation_id)?.quantity || 0;

    const built = buildLineItem(item, taxes, oldQty);

    if (item.mode === "edit" && editIndex !== null) {
      setLines((prev) => prev.map((l, i) => (i === editIndex ? built : l)));
    } else {
      setLines((prev) => {
        const idx = prev.findIndex((p) => p.product_id === built.product_id && p.variation_id === built.variation_id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = built;
          return copy;
        }
        return [...prev, built];
      });
    }
    setModalOpen(false);
    setSelectedProductId("");
    setEditIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      toast.error("En az bir ürün ekleyin");
      return;
    }
    setSaving(true);
    setErrors({});
    const fd = new FormData();
    fd.append("supplier_id", form.supplier_id);
    fd.append("date", form.date);
    fd.append("reference_no", form.reference_no);
    fd.append("subtotal", String(totals.subtotal));
    fd.append("tax", String(totals.totalTax));
    fd.append("discount", String(totals.totalDiscount));
    fd.append("total", String(totals.totalPrice));
    fd.append("status", form.status);
    fd.append("note", form.note);
    fd.append("products", JSON.stringify(lines));
    if (file) fd.append("file", file);

    try {
      if (isEdit) {
        await adminPurchaseApi.update(purchaseId!, fd);
        toast.success("Satın alma güncellendi");
      } else {
        await adminPurchaseApi.create(fd);
        toast.success("Satın alma oluşturuldu");
      }
      router.push("/admin/purchase");
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <form onSubmit={handleSubmit}>
        <AdminCard title={isEdit ? "Satın Alma Düzenle" : "Satın Alma Ekle"}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <Label className="mb-1 block text-sm">Tarih *</Label>
              <Input type="datetime-local" value={form.date.replace(" ", "T").slice(0, 16)} onChange={(e) => setForm({ ...form, date: e.target.value.replace("T", " ") + ":00" })} />
              <FieldError errors={errors} field="date" />
            </div>
            <div>
              <Label className="mb-1 block text-sm">Referans No</Label>
              <Input value={form.reference_no} onChange={(e) => setForm({ ...form, reference_no: e.target.value })} />
            </div>
            <FormSelect
              label="Durum"
              required
              value={form.status}
              onChange={(v) => setForm({ ...form, status: v })}
              options={Object.entries(PURCHASE_STATUS).map(([k, v]) => ({ value: k, label: v }))}
              error={firstFieldError(errors, "status")}
            />
            <div>
              <Label className="mb-1 block text-sm">Ek Dosya</Label>
              <Input type="file" accept="image/png,image/jpeg,image/jpg,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <FieldError errors={errors} field="file" />
            </div>
            <FormSelect
              label="Tedarikçi"
              required
              value={form.supplier_id}
              onChange={(v) => setForm({ ...form, supplier_id: v })}
              options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
              error={firstFieldError(errors, "supplier_id")}
            />
          </div>

          <div className="rounded-lg border border-amber-100 mb-6">
            <h4 className="px-4 py-3 font-medium bg-amber-50 text-amber-700 rounded-t-lg">Ürün Seç</h4>
            <div className="p-4">
              <select
                value={selectedProductId}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
              >
                <option value="">Ürün seçin...</option>
                {products.map((p) => (
                  <option key={String(p.id)} value={String(p.id)}>{String(p.name)}</option>
                ))}
              </select>
              <FieldError errors={errors} field="products" />
            </div>
          </div>

          <div className="overflow-x-auto border border-border rounded-lg mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-left text-muted">
                  <th className="p-3">Ürün</th>
                  <th className="p-3">Birim Maliyet</th>
                  <th className="p-3">Miktar</th>
                  <th className="p-3">İndirim</th>
                  <th className="p-3">Vergi</th>
                  <th className="p-3">Toplam</th>
                  <th className="p-3">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((item, index) => (
                  <tr key={`${item.product_id}-${item.variation_id}-${index}`} className="border-b border-border/50">
                    <td className="p-3">
                      {item.name}
                      {item.variation_names && <span className="text-muted text-xs block">({item.variation_names})</span>}
                    </td>
                    <td className="p-3">{item.price}</td>
                    <td className="p-3">
                      <Input
                        type="number"
                        min={1}
                        className="w-20 h-9"
                        value={item.quantity}
                        onChange={(e) => {
                          const qty = Number(e.target.value);
                          setLines((prev) => prev.map((l, i) => (i === index ? recalcLineQuantity({ ...l, quantity: qty }) : l)));
                        }}
                      />
                    </td>
                    <td className="p-3">{item.total_discount || "-"}</td>
                    <td className="p-3">{item.total_tax} ({item.total_tax_rate}%)</td>
                    <td className="p-3">{item.total}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button type="button" variant="ghost" size="icon" onClick={() => {
                          setDraft({
                            name: item.name,
                            quantity: item.quantity,
                            tax_id: item.tax_id,
                            price: item.price,
                            discount: item.discount,
                            variation_id: item.variation_id,
                            variation_names: item.variation_names,
                            product_id: item.product_id,
                            is_variation: item.is_variation,
                            sku: item.sku,
                            mode: "edit",
                          });
                          setEditIndex(index);
                          setModalOpen(true);
                        }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}>
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {lines.length > 0 && (
                  <tr className="font-medium bg-surface/50">
                    <td className="p-3" colSpan={2}>Toplam</td>
                    <td className="p-3">{totals.totalQuantity}</td>
                    <td className="p-3">{totals.totalDiscount}</td>
                    <td className="p-3">{totals.totalTax}</td>
                    <td className="p-3">{totals.totalPrice}</td>
                    <td className="p-3" />
                  </tr>
                )}
              </tbody>
            </table>
            {lines.length === 0 && <p className="text-center text-muted py-6">Henüz ürün eklenmedi</p>}
          </div>

          <div className="mb-6">
            <Label className="mb-1 block text-sm">Not</Label>
            <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={4} className="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            <FieldError errors={errors} field="note" />
          </div>

          <div className="flex gap-3 pt-4 border-t border-border">
            <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
            <Button type="button" variant="outline" onClick={() => router.push("/admin/purchase")}>İptal</Button>
          </div>
        </AdminCard>
      </form>

      <PurchaseProductModal
        open={modalOpen}
        item={draft}
        taxes={taxes}
        onClose={() => { setModalOpen(false); setSelectedProductId(""); }}
        onSubmit={handleModalSubmit}
      />
    </>
  );
}
