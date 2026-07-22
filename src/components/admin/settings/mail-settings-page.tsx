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
import { FieldError } from "@/components/admin/forms/form-fields";

const MAIL_ENCRYPTION = [
  { value: "ssl", label: "SSL" },
  { value: "tls", label: "TLS" },
] as const;

type MailForm = {
  mail_host: string;
  mail_port: string;
  mail_username: string;
  mail_password: string;
  mail_encryption: string;
  mail_from_name: string;
  mail_from_email: string;
};

const EMPTY_FORM: MailForm = {
  mail_host: "",
  mail_port: "",
  mail_username: "",
  mail_password: "",
  mail_encryption: "",
  mail_from_name: "",
  mail_from_email: "",
};

export function MailSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<MailForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.mail
      .get()
      .then((res) => {
        const data = (res.data || {}) as Record<string, unknown>;
        setForm({
          mail_host: String(data.mail_host || ""),
          mail_port: String(data.mail_port || ""),
          mail_username: String(data.mail_username || ""),
          mail_password: String(data.mail_password || ""),
          mail_encryption: String(data.mail_encryption || ""),
          mail_from_name: String(data.mail_from_name || ""),
          mail_from_email: String(data.mail_from_email || ""),
        });
      })
      .catch(() => toast.error("E-posta ayarları yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof MailForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSettingsApi.mail.update(form);
      toast.success("E-posta ayarları kaydedildi");
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title="E-Posta Ayarları">
      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-1.5 block">SMTP Host *</Label>
          <Input value={form.mail_host} onChange={(e) => set("mail_host", e.target.value)} required />
          <FieldError errors={errors} field="mail_host" />
        </div>

        <div>
          <Label className="mb-1.5 block">SMTP Port *</Label>
          <Input value={form.mail_port} onChange={(e) => set("mail_port", e.target.value)} required />
          <FieldError errors={errors} field="mail_port" />
        </div>

        <div>
          <Label className="mb-1.5 block">Kullanıcı Adı *</Label>
          <Input value={form.mail_username} onChange={(e) => set("mail_username", e.target.value)} required />
          <FieldError errors={errors} field="mail_username" />
        </div>

        <div>
          <Label className="mb-1.5 block">Şifre *</Label>
          <Input value={form.mail_password} onChange={(e) => set("mail_password", e.target.value)} required />
          <FieldError errors={errors} field="mail_password" />
        </div>

        <div>
          <Label className="mb-1.5 block">Gönderen Adı *</Label>
          <Input value={form.mail_from_name} onChange={(e) => set("mail_from_name", e.target.value)} required />
          <FieldError errors={errors} field="mail_from_name" />
        </div>

        <div>
          <Label className="mb-1.5 block">Gönderen E-posta *</Label>
          <Input
            type="email"
            value={form.mail_from_email}
            onChange={(e) => set("mail_from_email", e.target.value)}
            required
          />
          <FieldError errors={errors} field="mail_from_email" />
        </div>

        <div>
          <Label className="mb-2 block">Mail Şifreleme *</Label>
          <div className="flex flex-wrap gap-4">
            {MAIL_ENCRYPTION.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="mail_encryption"
                  checked={form.mail_encryption === opt.value}
                  onChange={() => set("mail_encryption", opt.value)}
                  className="accent-primary"
                />
                {opt.label}
              </label>
            ))}
          </div>
          <FieldError errors={errors} field="mail_encryption" />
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
