"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { FieldError, FormSelect } from "@/components/admin/forms/form-fields";

const OTP_TYPES = [
  { value: "5", label: "Her İkisi" },
  { value: "10", label: "SMS" },
  { value: "15", label: "E-posta" },
];

const OTP_DIGIT_LIMITS = [
  { value: "4", label: "4" },
  { value: "6", label: "6" },
  { value: "8", label: "8" },
];

const OTP_EXPIRE_TIMES = [
  { value: "5", label: "5 dk" },
  { value: "10", label: "10 dk" },
  { value: "15", label: "15 dk" },
  { value: "20", label: "20 dk" },
  { value: "30", label: "30 dk" },
  { value: "60", label: "60 dk" },
];

type OtpForm = {
  otp_type: string;
  otp_digit_limit: string;
  otp_expire_time: string;
};

const EMPTY_FORM: OtpForm = {
  otp_type: "",
  otp_digit_limit: "",
  otp_expire_time: "",
};

export function OtpSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<OtpForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.otp
      .get()
      .then((res) => {
        const data = (res.data || {}) as Record<string, unknown>;
        setForm({
          otp_type: String(data.otp_type ?? ""),
          otp_digit_limit: String(data.otp_digit_limit ?? ""),
          otp_expire_time: String(data.otp_expire_time ?? ""),
        });
      })
      .catch(() => toast.error("OTP ayarları yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSettingsApi.otp.update(form);
      toast.success("OTP ayarları kaydedildi");
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title="OTP Ayarları">
      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <FormSelect
            label="OTP Türü *"
            required
            value={form.otp_type}
            onChange={(v) => setForm((f) => ({ ...f, otp_type: v }))}
            options={OTP_TYPES}
          />
          <FieldError errors={errors} field="otp_type" />
        </div>

        <div>
          <FormSelect
            label="OTP Basamak Sınırı *"
            required
            value={form.otp_digit_limit}
            onChange={(v) => setForm((f) => ({ ...f, otp_digit_limit: v }))}
            options={OTP_DIGIT_LIMITS}
          />
          <FieldError errors={errors} field="otp_digit_limit" />
        </div>

        <div>
          <FormSelect
            label="OTP Geçerlilik Süresi *"
            required
            value={form.otp_expire_time}
            onChange={(v) => setForm((f) => ({ ...f, otp_expire_time: v }))}
            options={OTP_EXPIRE_TIMES}
          />
          <FieldError errors={errors} field="otp_expire_time" />
        </div>

        <div className="sm:col-span-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </form>
    </AdminCard>
  );
}
