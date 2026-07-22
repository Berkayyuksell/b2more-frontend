"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { ACTIVITY, ASK, STATUS } from "@/lib/admin-enums";
import { parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import type { SettingsField, SettingsKeyValueModule } from "@/lib/admin-settings-config";
import { ACTIVITY_OPTIONS, ASK_OPTIONS, STATUS_OPTIONS } from "@/lib/admin-settings-config";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";

function renderField(
  field: SettingsField,
  value: unknown,
  onChange: (v: unknown) => void,
  optionsMap: Record<string, { value: string | number; label: string }[]>,
  errors: FieldErrors,
) {
  const strVal = value == null ? "" : String(value);

  if (field.type === "textarea") {
    return (
      <div key={field.key} className="sm:col-span-2">
        <Label className="mb-1 block text-sm">{field.label}{field.required && " *"}</Label>
        <textarea
          value={strVal}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-h-[100px] rounded-lg border border-border px-3 py-2 text-sm"
          required={field.required}
        />
        <FieldError errors={errors} field={field.key} />
      </div>
    );
  }

  if (field.type === "select" || field.loadOptions) {
    const opts = field.loadOptions ? optionsMap[field.loadOptions] || [] : field.options || [];
    return (
      <FormSelect
        key={field.key}
        label={`${field.label}${field.required ? " *" : ""}`}
        required={field.required}
        value={strVal}
        onChange={(v) => onChange(v ? (Number.isNaN(Number(v)) ? v : Number(v)) : "")}
        options={opts.map((o) => ({ value: o.value, label: o.label }))}
        error={firstFieldError(errors, field.key)}
      />
    );
  }

  if (field.type === "status") {
    return (
      <RadioGroup
        key={field.key}
        label={field.label}
        name={field.key}
        required={field.required}
        value={Number(value ?? STATUS.ACTIVE)}
        onChange={(v) => onChange(v)}
        options={STATUS_OPTIONS}
      />
    );
  }

  if (field.type === "activity") {
    return (
      <RadioGroup
        key={field.key}
        label={field.label}
        name={field.key}
        required={field.required}
        value={Number(value ?? ACTIVITY.DISABLE)}
        onChange={(v) => onChange(v)}
        options={ACTIVITY_OPTIONS}
      />
    );
  }

  if (field.type === "ask") {
    return (
      <RadioGroup
        key={field.key}
        label={field.label}
        name={field.key}
        required={field.required}
        value={Number(value ?? ASK.NO)}
        onChange={(v) => onChange(v)}
        options={ASK_OPTIONS}
      />
    );
  }

  return (
    <div key={field.key}>
      <Label className="mb-1 block text-sm">{field.label}{field.required && " *"}</Label>
      <Input
        type={field.type === "password" ? "password" : field.type === "number" ? "number" : "text"}
        value={strVal}
        onChange={(e) => onChange(field.type === "number" ? e.target.value : e.target.value)}
        required={field.required}
      />
      <FieldError errors={errors} field={field.key} />
    </div>
  );
}

export function SettingsKeyValuePage({ config }: { config: SettingsKeyValueModule }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [optionsMap, setOptionsMap] = useState<Record<string, { value: string | number; label: string }[]>>({});

  useEffect(() => {
    const loads: Promise<void>[] = [];
    if (config.fields.some((f) => f.loadOptions === "pages")) {
      loads.push(
        adminSettingsApi.pages().then((res) => {
          setOptionsMap((m) => ({
            ...m,
            pages: ((res.data || []) as { id: number; title: string }[]).map((p) => ({ value: p.id, label: p.title })),
          }));
        })
      );
    }
    loads.push(
      adminSettingsApi.keyValue.get(config.endpoint).then((res) => {
        setForm((res.data || {}) as Record<string, unknown>);
      })
    );
    Promise.all(loads).catch(() => toast.error("Ayarlar yüklenemedi")).finally(() => setLoading(false));
  }, [config.endpoint, config.fields]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSettingsApi.keyValue.update(config.endpoint, form, config.method || "put");
      toast.success("Ayarlar kaydedildi");
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title={config.title}>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {config.fields.map((field) =>
            renderField(
              field,
              form[field.key],
              (v) => setForm((f) => ({ ...f, [field.key]: v })),
              optionsMap,
              errors,
            )
          )}
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
      </form>
    </AdminCard>
  );
}
