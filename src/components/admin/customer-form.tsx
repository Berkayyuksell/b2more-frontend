"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adminCustomerApi } from "@/lib/admin-api";
import { STATUS } from "@/lib/admin-enums";
import { parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";
import { CountryCodeSelect, normalizeCountryCodes, resolveDefaultCallingCode, resolveStoredCallingCode } from "@/components/admin/forms/country-code-select";
import type { CountryCode } from "@/types";

interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  country_code: string;
  customer_code: string;
  sub_customer_code: string;
  price_list_id: string;
  customer_limit_money: string;
  customer_limit_piece: string;
  status: number;
  password: string;
  password_confirmation: string;
}

const defaultForm = (): CustomerFormData => ({
  name: "",
  email: "",
  phone: "",
  country_code: "",
  customer_code: "",
  sub_customer_code: "",
  price_list_id: "",
  customer_limit_money: "0",
  customer_limit_piece: "0",
  status: STATUS.ACTIVE,
  password: "",
  password_confirmation: "",
});

function resolvePriceListId(customer: Record<string, unknown>): string {
  if (customer.price_list_id != null && customer.price_list_id !== "") {
    return String(customer.price_list_id);
  }
  const nested = customer.price_list as { id?: number | string } | null | undefined;
  if (nested?.id != null && nested.id !== "") {
    return String(nested.id);
  }
  return "";
}

function mapCustomerToForm(customer: Record<string, unknown>): CustomerFormData {
  return {
    name: String(customer.name || ""),
    email: String(customer.email || ""),
    phone: String(customer.phone || ""),
    country_code: String(customer.country_code || ""),
    customer_code: String(customer.customer_code || ""),
    sub_customer_code: String(customer.sub_customer_code || ""),
    price_list_id: resolvePriceListId(customer),
    customer_limit_money: String(customer.customer_limit_money ?? "0"),
    customer_limit_piece: String(customer.customer_limit_piece ?? "0"),
    status: Number(customer.status ?? STATUS.ACTIVE),
    password: "",
    password_confirmation: "",
  };
}

function mergePriceListOptions(
  lists: { id: number; name: string }[],
  selected?: { id?: number | string; name?: string } | null,
): { id: number; name: string }[] {
  if (!selected?.id) return lists;
  const selectedId = Number(selected.id);
  if (lists.some((item) => item.id === selectedId)) return lists;
  return [
    ...lists,
    { id: selectedId, name: String(selected.name || `Liste #${selectedId}`) },
  ];
}

interface Props {
  customerId?: string;
}

export function CustomerForm({ customerId }: Props) {
  const router = useRouter();
  const isEdit = !!customerId;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CustomerFormData>(defaultForm());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [priceLists, setPriceLists] = useState<{ id: number; name: string }[]>([]);
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);

  useEffect(() => {
    Promise.all([
      adminCustomerApi.priceLists({ order_column: "id", order_type: "asc", paginate: 0 }),
      adminCustomerApi.countryCodes(),
      adminCustomerApi.company(),
      isEdit ? adminCustomerApi.show(customerId!) : Promise.resolve(null),
    ])
      .then(([priceRes, countryRes, companyRes, showRes]) => {
        const codes = normalizeCountryCodes((countryRes.data || []) as Record<string, unknown>[]);
        const lists = ((priceRes.data || []) as Record<string, unknown>[]).map((p) => ({
          id: Number(p.id),
          name: String(p.name || ""),
        }));

        if (isEdit && showRes) {
          const c = showRes.data as Record<string, unknown>;
          const nestedPriceList = c.price_list as { id?: number; name?: string } | null | undefined;
          setPriceLists(
            mergePriceListOptions(lists, nestedPriceList?.id ? nestedPriceList : null),
          );
          setCountryCodes(codes);
          const mapped = mapCustomerToForm(c);
          mapped.country_code = resolveStoredCallingCode(mapped.country_code, codes);
          setForm(mapped);
        } else {
          setPriceLists(lists);
          setCountryCodes(codes);
          const company = companyRes.data as Record<string, unknown>;
          const code = resolveDefaultCallingCode(codes, company?.company_country_code);
          setForm((f) => ({
            ...f,
            country_code: code,
            price_list_id: lists[0] ? String(lists[0].id) : "",
          }));
        }
      })
      .catch(() => toast.error("Form verileri yüklenemedi"))
      .finally(() => setLoading(false));
  }, [customerId, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload: Record<string, unknown> = {
      ...form,
      price_list_id: form.price_list_id ? Number(form.price_list_id) : null,
      customer_limit_money: form.customer_limit_money ? Number(form.customer_limit_money) : 0,
      customer_limit_piece: form.customer_limit_piece ? Number(form.customer_limit_piece) : 0,
    };
    if (isEdit && !form.password) {
      delete payload.password;
      delete payload.password_confirmation;
    }
    try {
      if (isEdit) {
        await adminCustomerApi.update(customerId!, payload);
        toast.success("Müşteri güncellendi");
      } else {
        await adminCustomerApi.create(payload);
        toast.success("Müşteri oluşturuldu");
      }
      router.push("/admin/customers");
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
      <AdminCard title={isEdit ? "Müşteri Düzenle" : "Müşteri Ekle"}>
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
          <div>
            <Label className="mb-1 block text-sm">Müşteri Kodu</Label>
            <Input value={form.customer_code} onChange={(e) => setForm({ ...form, customer_code: e.target.value })} />
            <FieldError errors={errors} field="customer_code" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Alt Müşteri Kodu</Label>
            <Input value={form.sub_customer_code} onChange={(e) => setForm({ ...form, sub_customer_code: e.target.value })} />
            <FieldError errors={errors} field="sub_customer_code" />
          </div>
          <FormSelect
            label="Fiyat Listesi"
            required
            value={form.price_list_id}
            onChange={(v) => setForm({ ...form, price_list_id: v })}
            options={priceLists.map((p) => ({ value: p.id, label: p.name }))}
            error={firstFieldError(errors, "price_list_id")}
          />
          <div>
            <Label className="mb-1 block text-sm">Limit (Tutar)</Label>
            <Input type="number" step="0.01" min="0" value={form.customer_limit_money} onChange={(e) => setForm({ ...form, customer_limit_money: e.target.value })} />
            <FieldError errors={errors} field="customer_limit_money" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Limit (Adet)</Label>
            <Input type="number" min="0" value={form.customer_limit_piece} onChange={(e) => setForm({ ...form, customer_limit_piece: e.target.value })} />
            <FieldError errors={errors} field="customer_limit_piece" />
          </div>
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
            <Input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <FieldError errors={errors} field="password" />
          </div>
          <div>
            <Label className="mb-1 block text-sm">{isEdit ? "Şifre Tekrar" : "Şifre Tekrar *"}</Label>
            <Input type="password" autoComplete="new-password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
            <FieldError errors={errors} field="password_confirmation" />
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-4 border-t border-border">
          <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/customers")}>İptal</Button>
        </div>
      </AdminCard>
    </form>
  );
}
