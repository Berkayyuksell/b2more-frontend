"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, RadioGroup } from "@/components/admin/forms/form-fields";
import { OrderAreaSection } from "@/components/admin/settings/order-area-section";

const SHIPPING_METHODS = [
  { value: 5, label: "Ürün Bazlı" },
  { value: 10, label: "Sabit Ücret" },
  { value: 15, label: "Bölge Bazlı" },
] as const;

const PRODUCT_WISE = 5;
const FLAT_RATE_WISE = 10;
const AREA_WISE = 15;

export function SettingsShippingPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.shippingSetup
      .get()
      .then((res) => setForm((res.data || {}) as Record<string, unknown>))
      .catch(() => toast.error("Kargo ayarları yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  const method = Number(form.shipping_setup_method ?? PRODUCT_WISE);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSettingsApi.shippingSetup.update(form);
      toast.success("Kargo ayarları kaydedildi");
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminCard title="Kargo Ayarları">
        <RadioGroup
          label="Kargo Yöntemi"
          name="shipping_setup_method"
          value={method}
          onChange={(v) => setForm((f) => ({ ...f, shipping_setup_method: v }))}
          options={[...SHIPPING_METHODS]}
          required
        />
        <FieldError errors={errors} field="shipping_setup_method" />

        {method === PRODUCT_WISE && (
          <div className="mt-6">
            <Button type="submit" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        )}
      </AdminCard>

      {method === FLAT_RATE_WISE && (
        <AdminCard title="Sabit Ücret">
          <div className="max-w-sm">
            <Label className="mb-1 block text-sm">Kargo Ücreti *</Label>
            <Input
              value={String(form.shipping_setup_flat_rate_wise_cost ?? "")}
              onChange={(e) =>
                setForm((f) => ({ ...f, shipping_setup_flat_rate_wise_cost: e.target.value }))
              }
              required
            />
            <FieldError errors={errors} field="shipping_setup_flat_rate_wise_cost" />
          </div>
          <div className="mt-6">
            <Button type="submit" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </AdminCard>
      )}

      {method === AREA_WISE && (
        <>
          <AdminCard title="Bölge Bazlı Varsayılan Ücret">
            <div className="max-w-sm">
              <Label className="mb-1 block text-sm">Varsayılan Kargo Ücreti *</Label>
              <Input
                value={String(form.shipping_setup_area_wise_default_cost ?? "")}
                onChange={(e) =>
                  setForm((f) => ({ ...f, shipping_setup_area_wise_default_cost: e.target.value }))
                }
                required
              />
              <FieldError errors={errors} field="shipping_setup_area_wise_default_cost" />
            </div>
            <div className="mt-6">
              <Button type="submit" disabled={saving}>
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </div>
          </AdminCard>

          <OrderAreaSection />
        </>
      )}
    </form>
  );
}
