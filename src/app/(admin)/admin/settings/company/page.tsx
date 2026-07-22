"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";

const FIELDS = [
  { key: "company_name", label: "Şirket Adı", required: true },
  { key: "company_email", label: "E-posta", required: true },
  { key: "company_phone", label: "Telefon", required: true },
  { key: "company_website", label: "Web Sitesi" },
  { key: "company_city", label: "İlçe", required: true },
  { key: "company_state", label: "Şehir", required: true },
  { key: "company_zip_code", label: "Posta Kodu", required: true },
  { key: "company_address", label: "Adres", type: "textarea", required: true },
  { key: "company_latitude", label: "Enlem" },
  { key: "company_longitude", label: "Boylam" },
];

export default function CompanySettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    adminSettingsApi.company.get().then((res) => {
      const data = res.data as Record<string, string>;
      setForm(Object.fromEntries(FIELDS.map((f) => [f.key, data[f.key] || ""])));
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSettingsApi.company.update(form);
      toast.success("Şirket bilgileri kaydedildi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title="Şirket Parametreleri">
      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
            <Label className="mb-1.5 block">{f.label}{f.required && " *"}</Label>
            {f.type === "textarea" ? (
              <textarea
                value={form[f.key] || ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full min-h-[80px] rounded-lg border border-border p-3 text-sm"
                required={f.required}
              />
            ) : (
              <Input
                value={form[f.key] || ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                required={f.required}
              />
            )}
          </div>
        ))}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
        </div>
      </form>
    </AdminCard>
  );
}
