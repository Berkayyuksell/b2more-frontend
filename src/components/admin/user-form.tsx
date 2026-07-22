"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adminRoleApi } from "@/lib/admin-api";
import { STATUS } from "@/lib/admin-enums";
import { parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";
import { CountryCodeSelect, normalizeCountryCodes, resolveDefaultCallingCode } from "@/components/admin/forms/country-code-select";
import type { CountryCode } from "@/types";

export type UserModuleKind = "employee" | "administrator";

interface UserFormData {
  name: string;
  email: string;
  phone: string;
  country_code: string;
  status: number;
  password: string;
  password_confirmation: string;
  role_id: string;
}

const defaultForm = (): UserFormData => ({
  name: "",
  email: "",
  phone: "",
  country_code: "",
  status: STATUS.ACTIVE,
  password: "",
  password_confirmation: "",
  role_id: "",
});

type UserApi = {
  show: (id: string) => Promise<{ data: Record<string, unknown> }>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
  update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
  countryCodes: () => Promise<{ data: Record<string, unknown>[] }>;
  company: () => Promise<{ data: Record<string, unknown> }>;
};

interface Props {
  kind: UserModuleKind;
  userId?: string;
  api: UserApi;
  listPath: string;
  title: string;
}

export function UserForm({ kind, userId, api, listPath, title }: Props) {
  const router = useRouter();
  const isEdit = !!userId;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UserFormData>(defaultForm());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);
  const [roles, setRoles] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    const loads: Promise<unknown>[] = [
      api.countryCodes(),
      api.company(),
      kind === "employee"
        ? adminRoleApi.list({ order_column: "id", order_type: "asc", excepts: "1|2", paginate: 0 })
        : Promise.resolve(null),
      isEdit ? api.show(userId!) : Promise.resolve(null),
    ];

    Promise.all(loads)
      .then(([countryRes, companyRes, roleRes, showRes]) => {
        const codes = normalizeCountryCodes(((countryRes as { data: unknown }).data || []) as Record<string, unknown>[]);
        setCountryCodes(codes);

        if (kind === "employee" && roleRes) {
          setRoles(((roleRes as { data: { id: number; name: string }[] }).data || []) as { id: number; name: string }[]);
        }

        if (isEdit && showRes) {
          const u = (showRes as { data: Record<string, unknown> }).data;
          setForm({
            name: String(u.name || ""),
            email: String(u.email || ""),
            phone: String(u.phone || ""),
            country_code: String(u.country_code || ""),
            status: Number(u.status ?? STATUS.ACTIVE),
            password: "",
            password_confirmation: "",
            role_id: u.role_id != null ? String(u.role_id) : "",
          });
        } else {
          const company = (companyRes as { data: Record<string, unknown> }).data;
          const code = resolveDefaultCallingCode(codes, company?.company_country_code);
          setForm((f) => ({ ...f, country_code: code }));
        }
      })
      .catch(() => toast.error("Form verileri yüklenemedi"))
      .finally(() => setLoading(false));
  }, [api, kind, userId, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      country_code: form.country_code,
      status: form.status,
    };

    if (kind === "employee" && form.role_id) {
      payload.role_id = Number(form.role_id);
    }

    if (!isEdit || form.password) {
      payload.password = form.password;
      payload.password_confirmation = form.password_confirmation;
    }

    try {
      if (isEdit) {
        await api.update(userId!, payload);
        toast.success(`${title} güncellendi`);
      } else {
        await api.create(payload);
        toast.success(`${title} oluşturuldu`);
      }
      router.push(listPath);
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
      <AdminCard title={isEdit ? `${title} Düzenle` : `${title} Ekle`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="mb-1 block text-sm">Ad *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <FieldError errors={errors} field="name" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">E-posta *</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <FieldError errors={errors} field="email" />
          </div>
          <CountryCodeSelect
            required
            value={form.country_code}
            onChange={(v) => setForm({ ...form, country_code: v })}
            codes={countryCodes}
            error={firstFieldError(errors, "country_code")}
          />
          <div>
            <Label className="mb-1 block text-sm">Telefon</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <FieldError errors={errors} field="phone" />
          </div>
          {kind === "employee" && (
            <FormSelect
              label="Rol"
              required
              value={form.role_id}
              onChange={(v) => setForm({ ...form, role_id: v })}
              options={roles.map((r) => ({ value: String(r.id), label: r.name }))}
              error={firstFieldError(errors, "role_id")}
            />
          )}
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
          <div>
            <Label className="mb-1 block text-sm">{isEdit ? "Şifre (boş bırakılırsa değişmez)" : "Şifre *"}</Label>
            <Input
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <FieldError errors={errors} field="password" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">{isEdit ? "Şifre Tekrar" : "Şifre Tekrar *"}</Label>
            <Input
              type="password"
              autoComplete="new-password"
              value={form.password_confirmation}
              onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
            />
            <FieldError errors={errors} field="password_confirmation" />
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-4 border-t border-border">
          <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push(listPath)}>İptal</Button>
        </div>
      </AdminCard>
    </form>
  );
}
