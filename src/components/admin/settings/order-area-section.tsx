"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, firstFieldError, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { STATUS } from "@/lib/admin-enums";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormSelect, RadioGroup } from "@/components/admin/forms/form-fields";
import { STATUS_OPTIONS } from "@/lib/admin-settings-config";

type OrderAreaRow = {
  id: number;
  country: string;
  state: string;
  city: string;
  shipping_cost: string;
  status: number;
};

type LocationOption = { name: string };

type OrderAreaForm = {
  country: string;
  state: string;
  city: string;
  shipping_cost: string;
  status: number;
};

const EMPTY_FORM: OrderAreaForm = {
  country: "",
  state: "",
  city: "",
  shipping_cost: "",
  status: STATUS.ACTIVE,
};

export function OrderAreaSection() {
  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<OrderAreaRow>({
    fetchFn: adminSettingsApi.orderArea.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<OrderAreaRow>>,
  });

  const [countries, setCountries] = useState<LocationOption[]>([]);
  const [states, setStates] = useState<LocationOption[]>([]);
  const [cities, setCities] = useState<LocationOption[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<OrderAreaForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    adminSettingsApi.country
      .listAll()
      .then((res) => {
        setCountries(
          (res.data || []).map((c) => ({ name: String(c.name || "") })).filter((c) => c.name),
        );
      })
      .catch(() => {});
  }, []);

  const loadStates = async (country: string) => {
    if (!country) {
      setStates([]);
      return;
    }
    const res = await adminSettingsApi.state.byCountry(country);
    setStates((res.data || []).map((s) => ({ name: String(s.name || "") })).filter((s) => s.name));
  };

  const loadCities = async (state: string) => {
    if (!state) {
      setCities([]);
      return;
    }
    const res = await adminSettingsApi.city.byState(state);
    setCities((res.data || []).map((c) => ({ name: String(c.name || "") })).filter((c) => c.name));
  };

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setStates([]);
    setCities([]);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = async (row: OrderAreaRow) => {
    setEditId(row.id);
    setErrors({});
    setModalOpen(true);

    if (row.country) await loadStates(row.country);
    if (row.state) await loadCities(row.state);

    setForm({
      country: row.country || "",
      state: row.state || "",
      city: row.city || "",
      shipping_cost: String(row.shipping_cost || ""),
      status: Number(row.status) || STATUS.ACTIVE,
    });
  };

  const handleCountryChange = async (country: string) => {
    setForm((f) => ({ ...f, country, state: "", city: "" }));
    setStates([]);
    setCities([]);
    if (country) await loadStates(country);
  };

  const handleStateChange = async (state: string) => {
    setForm((f) => ({ ...f, state, city: "" }));
    setCities([]);
    if (state) await loadCities(state);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(EMPTY_FORM);
    setStates([]);
    setCities([]);
    setErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload = {
      country: form.country,
      state: form.state || "",
      city: form.city || "",
      shipping_cost: form.shipping_cost,
      status: form.status,
    };

    try {
      if (editId) {
        await adminSettingsApi.orderArea.update(editId, payload);
        toast.success("Sipariş bölgesi güncellendi");
      } else {
        await adminSettingsApi.orderArea.create(payload);
        toast.success("Sipariş bölgesi eklendi");
      }
      closeModal();
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu sipariş bölgesini silmek istediğinize emin misiniz?")) return;
    try {
      await adminSettingsApi.orderArea.delete(id);
      toast.success("Sipariş bölgesi silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title="Sipariş Bölgeleri"
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> Bölge Ekle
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
                    <th className="pb-3 font-medium">Ülke</th>
                    <th className="pb-3 font-medium">Eyalet / İl</th>
                    <th className="pb-3 font-medium">Şehir</th>
                    <th className="pb-3 font-medium">Kargo Ücreti</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3">{row.country}</td>
                      <td className="py-3">{row.state || "—"}</td>
                      <td className="py-3">{row.city || "—"}</td>
                      <td className="py-3">{row.shipping_cost}</td>
                      <td className="py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Sipariş Bölgesi Düzenle" : "Sipariş Bölgesi Ekle"}
            </h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect
                  label="Ülke *"
                  required
                  value={form.country}
                  onChange={handleCountryChange}
                  options={countries.map((c) => ({ value: c.name, label: c.name }))}
                  error={firstFieldError(errors, "country")}
                />
                <FormSelect
                  label="Eyalet / İl"
                  value={form.state}
                  onChange={handleStateChange}
                  options={states.map((s) => ({ value: s.name, label: s.name }))}
                  error={firstFieldError(errors, "state")}
                  placeholder="Seçin (opsiyonel)"
                />
                <FormSelect
                  label="Şehir"
                  value={form.city}
                  onChange={(v) => setForm((f) => ({ ...f, city: v }))}
                  options={cities.map((c) => ({ value: c.name, label: c.name }))}
                  error={firstFieldError(errors, "city")}
                  placeholder="Seçin (opsiyonel)"
                />
                <div>
                  <Label className="mb-1 block text-sm">Kargo Ücreti *</Label>
                  <Input
                    value={form.shipping_cost}
                    onChange={(e) => setForm((f) => ({ ...f, shipping_cost: e.target.value }))}
                    required
                  />
                  <FieldError errors={errors} field="shipping_cost" />
                </div>
                <RadioGroup
                  label="Durum"
                  name="order_area_status"
                  value={form.status}
                  onChange={(v) => setForm((f) => ({ ...f, status: v }))}
                  options={STATUS_OPTIONS}
                  required
                />
              </div>
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={closeModal}>
                  İptal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
