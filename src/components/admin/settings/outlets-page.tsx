"use client";

import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminOutletApi, adminSettingsApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { STATUS } from "@/lib/admin-enums";
import { STATUS_OPTIONS } from "@/lib/admin-settings-config";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, RadioGroup } from "@/components/admin/forms/form-fields";
import {
  CountryCodeSelect,
  normalizeCountryCodes,
  resolveDefaultCallingCode,
} from "@/components/admin/forms/country-code-select";
import type { CountryCode } from "@/types";

type OutletRow = Record<string, unknown> & {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  country_code?: string;
  latitude?: string;
  longitude?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  address?: string;
  status: number;
};

const DEFAULT_FORM: {
  name: string;
  email: string;
  country_code: string;
  phone: string;
  latitude: string;
  longitude: string;
  city: string;
  state: string;
  zip_code: string;
  address: string;
  status: number;
} = {
  name: "",
  email: "",
  country_code: "",
  phone: "",
  latitude: "",
  longitude: "",
  city: "",
  state: "",
  zip_code: "",
  address: "",
  status: STATUS.ACTIVE,
};

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
  const text = value != null && String(value).trim() !== "" ? String(value) : "-";
  return (
    <div className="flex flex-col sm:flex-row sm:gap-4 py-2 border-b border-border/50 last:border-0">
      <span className="text-sm font-medium text-muted sm:w-36 shrink-0">{label}</span>
      <span className="text-sm">{text}</span>
    </div>
  );
}

export function OutletsPage() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<OutletRow>({
    fetchFn: adminOutletApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<OutletRow>>,
    defaultParams: { order_column: "id", order_type: "desc" },
  });

  const [defaultOutletId, setDefaultOutletId] = useState<number | null>(null);
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [showRow, setShowRow] = useState<OutletRow | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    Promise.all([adminSettingsApi.site.get(), adminOutletApi.countryCodes()])
      .then(([siteRes, codesRes]) => {
        const siteDefault = siteRes.data?.site_default_outlet;
        setDefaultOutletId(siteDefault != null ? Number(siteDefault) : null);
        const codes = normalizeCountryCodes((codesRes.data || []) as Record<string, unknown>[]);
        setCountryCodes(codes);
      })
      .catch(() => {
        // non-blocking
      });
  }, []);

  const resetForm = (countryCode?: string) => {
    setForm({
      ...DEFAULT_FORM,
      country_code: countryCode || resolveDefaultCallingCode(countryCodes),
    });
  };

  const openCreate = () => {
    setEditId(null);
    resetForm();
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: OutletRow) => {
    setEditId(row.id);
    setForm({
      name: String(row.name ?? ""),
      email: String(row.email ?? ""),
      country_code: String(row.country_code ?? resolveDefaultCallingCode(countryCodes)),
      phone: String(row.phone ?? ""),
      latitude: String(row.latitude ?? ""),
      longitude: String(row.longitude ?? ""),
      city: String(row.city ?? ""),
      state: String(row.state ?? ""),
      zip_code: String(row.zip_code ?? ""),
      address: String(row.address ?? ""),
      status: Number(row.status ?? STATUS.ACTIVE),
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editId) {
        await adminOutletApi.update(editId, form);
        toast.success("Outlet güncellendi");
      } else {
        await adminOutletApi.create(form);
        toast.success("Outlet eklendi");
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu outlet'i silmek istediğinize emin misiniz?")) return;
    try {
      await adminOutletApi.delete(id);
      toast.success("Outlet silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Outlets"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Outlet Ekle
          </Button>
        }
      >
        {loading ? (
          <PageLoader />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Ad</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => {
                    const isDefault = defaultOutletId === row.id;
                    return (
                      <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                        <td className="py-3 font-medium">
                          {row.name}
                          {isDefault && (
                            <span className="text-muted font-normal ml-1">(Varsayılan)</span>
                          )}
                        </td>
                        <td className="py-3">
                          <StatusBadge status={Number(row.status)} />
                        </td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setShowRow(row)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            {!isDefault && (
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                                <Trash2 className="h-4 w-4 text-danger" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {items.length === 0 && (
                <p className="text-center text-muted py-8">Kayıt bulunamadı</p>
              )}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Outlet Düzenle" : "Outlet Ekle"}
            </h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1 block text-sm">Ad *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <FieldError errors={errors} field="name" />
                </div>

                <div>
                  <Label className="mb-1 block text-sm">
                    Enlem / Boylam
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Enlem"
                      value={form.latitude}
                      onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    />
                    <Input
                      placeholder="Boylam"
                      value={form.longitude}
                      onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    />
                  </div>
                  <FieldError errors={errors} field="latitude" />
                  <FieldError errors={errors} field="longitude" />
                </div>

                <div>
                  <Label className="mb-1 block text-sm">E-posta</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <FieldError errors={errors} field="email" />
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CountryCodeSelect
                    label="Ülke Kodu"
                    value={form.country_code}
                    onChange={(v) => setForm({ ...form, country_code: v })}
                    codes={countryCodes}
                    error={errors.country_code?.[0]}
                  />
                  <div>
                    <Label className="mb-1 block text-sm">Telefon</Label>
                    <Input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <FieldError errors={errors} field="phone" />
                  </div>
                </div>

                <div>
                  <Label className="mb-1 block text-sm">Şehir *</Label>
                  <Input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                  <FieldError errors={errors} field="city" />
                </div>

                <div>
                  <Label className="mb-1 block text-sm">İl / Eyalet *</Label>
                  <Input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                  <FieldError errors={errors} field="state" />
                </div>

                <div>
                  <Label className="mb-1 block text-sm">Posta Kodu *</Label>
                  <Input
                    value={form.zip_code}
                    onChange={(e) => setForm({ ...form, zip_code: e.target.value })}
                  />
                  <FieldError errors={errors} field="zip_code" />
                </div>

                <RadioGroup
                  label="Durum"
                  name="status"
                  required
                  value={form.status}
                  onChange={(v) => setForm({ ...form, status: v })}
                  options={STATUS_OPTIONS}
                />

                <div className="sm:col-span-2">
                  <Label className="mb-1 block text-sm">Adres *</Label>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full min-h-[80px] rounded-lg border border-border px-3 py-2 text-sm"
                  />
                  <FieldError errors={errors} field="address" />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                  İptal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Outlet Detayı</h3>
            <DetailRow label="Ad" value={showRow.name} />
            <DetailRow label="Enlem" value={showRow.latitude} />
            <DetailRow label="Boylam" value={showRow.longitude} />
            <DetailRow label="E-posta" value={showRow.email} />
            <DetailRow
              label="Telefon"
              value={
                showRow.phone
                  ? `${showRow.country_code || ""}${showRow.phone}`
                  : undefined
              }
            />
            <DetailRow label="Şehir" value={showRow.city} />
            <DetailRow label="İl / Eyalet" value={showRow.state} />
            <DetailRow label="Posta Kodu" value={showRow.zip_code} />
            <DetailRow label="Adres" value={showRow.address} />
            <div className="flex flex-col sm:flex-row sm:gap-4 py-2">
              <span className="text-sm font-medium text-muted sm:w-36 shrink-0">Durum</span>
              <StatusBadge status={Number(showRow.status)} />
            </div>
            <Button className="mt-6" variant="outline" onClick={() => setShowRow(null)}>
              Kapat
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
