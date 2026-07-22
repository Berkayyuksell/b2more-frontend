"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { ACTIVITY, ASK } from "@/lib/admin-enums";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";

const DATE_FORMATS = [
  "d-m-Y", "m-d-Y", "Y-m-d", "d.m.Y", "m.d.Y", "Y.m.d", "d/m/Y", "m/d/Y", "Y/m/d",
].map((id) => ({ value: id, label: id }));

const TIME_FORMATS = [
  { value: "h:i A", label: "12 saat (h:i A)" },
  { value: "H:i", label: "24 saat (H:i)" },
];

const CURRENCY_POSITION = [
  { value: 5, label: "Sol" },
  { value: 10, label: "Sağ" },
];

export default function SiteSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [timezones, setTimezones] = useState<{ name: string }[]>([]);
  const [languages, setLanguages] = useState<{ id: number; name: string }[]>([]);
  const [currencies, setCurrencies] = useState<{ id: number; name: string; symbol: string }[]>([]);
  const [smsGateways, setSmsGateways] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    Promise.all([
      adminSettingsApi.site.get(),
      adminSettingsApi.timezone(),
      adminSettingsApi.language(),
      adminSettingsApi.currency(),
      adminSettingsApi.smsGateway.list({ paginate: 0 }),
    ]).then(([siteRes, tzRes, langRes, curRes, smsRes]) => {
      setForm((siteRes.data || {}) as Record<string, unknown>);
      setTimezones((tzRes.data || []) as { name: string }[]);
      setLanguages((langRes.data || []) as { id: number; name: string }[]);
      setCurrencies((curRes.data || []) as { id: number; name: string; symbol: string }[]);
      setSmsGateways((smsRes.data || []) as { id: number; name: string }[]);
    }).finally(() => setLoading(false));
  }, []);

  const set = (key: string, val: unknown) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSettingsApi.site.update(form);
      toast.success("Site ayarları kaydedildi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  const currencySymbol = currencies.find((c) => c.id === Number(form.site_default_currency))?.symbol || "₺";

  return (
    <AdminCard title="Site Ayarları">
      <form onSubmit={handleSave} className="space-y-8">
        <div>
          <h4 className="text-sm font-semibold mb-4 text-muted uppercase tracking-wide">Genel</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect label="Tarih Formatı *" required value={String(form.site_date_format || "")} onChange={(v) => set("site_date_format", v)} options={DATE_FORMATS} />
            <FormSelect label="Saat Formatı *" required value={String(form.site_time_format || "")} onChange={(v) => set("site_time_format", v)} options={TIME_FORMATS} />
            <FormSelect label="Varsayılan Saat Dilimi *" required value={String(form.site_default_timezone || "")} onChange={(v) => set("site_default_timezone", v)} options={timezones.map((t) => ({ value: t.name, label: t.name }))} />
            <FormSelect label="Varsayılan Dil *" required value={String(form.site_default_language || "")} onChange={(v) => set("site_default_language", Number(v))} options={languages.map((l) => ({ value: l.id, label: l.name }))} />
            <FormSelect label="Varsayılan Para Birimi *" required value={String(form.site_default_currency || "")} onChange={(v) => set("site_default_currency", Number(v))} options={currencies.map((c) => ({ value: c.id, label: `${c.name} (${c.symbol})` }))} />
            <FormSelect label="Varsayılan SMS Gateway" value={String(form.site_default_sms_gateway || "")} onChange={(v) => set("site_default_sms_gateway", v ? Number(v) : "")} options={smsGateways.map((g) => ({ value: g.id, label: g.name }))} />
            <div>
              <Label className="mb-1.5 block">Telif Hakkı *</Label>
              <Input value={String(form.site_copyright || "")} onChange={(e) => set("site_copyright", e.target.value)} required />
            </div>
            <div>
              <Label className="mb-1.5 block">Ondalık Basamak *</Label>
              <Input type="number" value={String(form.site_digit_after_decimal_point ?? 2)} onChange={(e) => set("site_digit_after_decimal_point", e.target.value)} required />
            </div>
            <div>
              <Label className="mb-1.5 block">Android Uygulama Linki</Label>
              <Input value={String(form.site_android_app_link || "")} onChange={(e) => set("site_android_app_link", e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block">iOS Uygulama Linki</Label>
              <Input value={String(form.site_ios_app_link || "")} onChange={(e) => set("site_ios_app_link", e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block">Max. Satın Alma Adedi *</Label>
              <Input type="number" value={String(form.site_non_purchase_product_maximum_quantity || "")} onChange={(e) => set("site_non_purchase_product_maximum_quantity", e.target.value)} required />
            </div>
            <RadioGroup label={`Para Birimi Konumu (${currencySymbol})`} name="currency_pos" required value={Number(form.site_currency_position ?? 5)} onChange={(v) => set("site_currency_position", v)} options={CURRENCY_POSITION.map((o) => ({ ...o, label: o.value === 5 ? `Sol (${currencySymbol})` : `Sağ (${currencySymbol})` }))} />
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <h4 className="text-sm font-semibold mb-4 text-muted uppercase tracking-wide">Özellikler</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <RadioGroup label="Kapıda Ödeme" name="cod" value={Number(form.site_cash_on_delivery) || ACTIVITY.DISABLE} onChange={(v) => set("site_cash_on_delivery", v)} options={[{ value: ACTIVITY.ENABLE, label: "Aktif" }, { value: ACTIVITY.DISABLE, label: "Pasif" }]} />
            <RadioGroup label="Online Ödeme" name="online" value={Number(form.site_online_payment_gateway) || ACTIVITY.DISABLE} onChange={(v) => set("site_online_payment_gateway", v)} options={[{ value: ACTIVITY.ENABLE, label: "Aktif" }, { value: ACTIVITY.DISABLE, label: "Pasif" }]} />
            <RadioGroup label="Dil Değiştirici" name="lang" value={Number(form.site_language_switch) || ACTIVITY.DISABLE} onChange={(v) => set("site_language_switch", v)} options={[{ value: ACTIVITY.ENABLE, label: "Evet" }, { value: ACTIVITY.DISABLE, label: "Hayır" }]} />
            <RadioGroup label="E-posta Doğrulama" name="email_v" value={Number(form.site_email_verification) || ACTIVITY.DISABLE} onChange={(v) => set("site_email_verification", v)} options={[{ value: ACTIVITY.ENABLE, label: "Evet" }, { value: ACTIVITY.DISABLE, label: "Hayır" }]} />
            <RadioGroup label="Telefon Doğrulama" name="phone_v" value={Number(form.site_phone_verification) || ACTIVITY.DISABLE} onChange={(v) => set("site_phone_verification", v)} options={[{ value: ACTIVITY.ENABLE, label: "Evet" }, { value: ACTIVITY.DISABLE, label: "Hayır" }]} />
            <RadioGroup label="Debug Modu" name="debug" value={Number(form.site_app_debug) || ACTIVITY.DISABLE} onChange={(v) => set("site_app_debug", v)} options={[{ value: ACTIVITY.ENABLE, label: "Aktif" }, { value: ACTIVITY.DISABLE, label: "Pasif" }]} />
            <RadioGroup label="Özel Stok Tablosu" name="stock_table" value={Number(form.site_use_custom_stock_table) || ACTIVITY.DISABLE} onChange={(v) => set("site_use_custom_stock_table", v)} options={[{ value: ACTIVITY.ENABLE, label: "Evet" }, { value: ACTIVITY.DISABLE, label: "Hayır" }]} />
            <RadioGroup label="İade Tutarı Krediye Eklensin" name="return_credit" value={Number(form.site_is_return_product_price_add_to_credit) || ASK.NO} onChange={(v) => set("site_is_return_product_price_add_to_credit", v)} options={[{ value: ASK.YES, label: "Evet" }, { value: ASK.NO, label: "Hayır" }]} />
          </div>
        </div>

        <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
      </form>
    </AdminCard>
  );
}
