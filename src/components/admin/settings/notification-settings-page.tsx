"use client";

import { useEffect, useRef, useState } from "react";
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

const FIELDS = [
  { key: "notification_fcm_public_vapid_key", label: "Firebase Public VAPID Key (Key Pair)" },
  { key: "notification_fcm_api_key", label: "Firebase API Key" },
  { key: "notification_fcm_auth_domain", label: "Firebase Auth Domain" },
  { key: "notification_fcm_project_id", label: "Firebase Project ID" },
  { key: "notification_fcm_storage_bucket", label: "Firebase Storage Bucket" },
  { key: "notification_fcm_messaging_sender_id", label: "Firebase Message Sender ID" },
  { key: "notification_fcm_app_id", label: "Firebase App ID" },
  { key: "notification_fcm_measurement_id", label: "Firebase Measurement ID" },
] as const;

type NotificationForm = Record<(typeof FIELDS)[number]["key"], string>;

const EMPTY_FORM: NotificationForm = {
  notification_fcm_public_vapid_key: "",
  notification_fcm_api_key: "",
  notification_fcm_auth_domain: "",
  notification_fcm_project_id: "",
  notification_fcm_storage_bucket: "",
  notification_fcm_messaging_sender_id: "",
  notification_fcm_app_id: "",
  notification_fcm_measurement_id: "",
};

export function NotificationSettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<NotificationForm>(EMPTY_FORM);
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.notification
      .get()
      .then((res) => {
        const data = (res.data || {}) as Record<string, unknown>;
        setForm(
          Object.fromEntries(
            FIELDS.map((f) => [f.key, String(data[f.key] ?? "")]),
          ) as NotificationForm,
        );
      })
      .catch(() => toast.error("Bildirim ayarları yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const fd = new FormData();
    FIELDS.forEach((f) => fd.append(f.key, form[f.key]));
    if (jsonFile) fd.append("notification_fcm_json_file", jsonFile);

    try {
      await adminSettingsApi.notification.update(fd);
      toast.success("Bildirim ayarları kaydedildi");

      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((r) => r.unregister()));
      }

      setJsonFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title="Bildirim Ayarları (FCM)">
      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <Label className="mb-1.5 block">{f.label} *</Label>
            <Input
              value={form[f.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              required
            />
            <FieldError errors={errors} field={f.key} />
          </div>
        ))}

        <div>
          <Label className="mb-1.5 block">JSON Dosyası *</Label>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => setJsonFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:text-white"
          />
          <p className="text-xs text-muted mt-1">
            İlk kayıtta zorunlu. Güncellemede mevcut dosya varsa boş bırakabilirsiniz.
          </p>
          <FieldError errors={errors} field="notification_fcm_json_file" />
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
