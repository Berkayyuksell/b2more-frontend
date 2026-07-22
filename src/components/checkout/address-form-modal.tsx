"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api";
import { useAddressForm } from "@/hooks/use-address-form";
import { useTranslation } from "@/hooks/use-translation";
import { CountryCodeSelect } from "@/components/admin/forms/country-code-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address } from "@/types";

interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (address: Address) => void;
  editAddress?: Address | null;
}

function phoneDigitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function AddressFormModal({
  open,
  onClose,
  onSaved,
  editAddress = null,
}: AddressFormModalProps) {
  const { t } = useTranslation();
  const {
    form,
    setForm,
    countries,
    states,
    cities,
    countryCodes,
    loadingLocations,
    handleCountryChange,
    handleStateChange,
    resetForm,
    populateForEdit,
    save,
  } = useAddressForm();

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;

    setFieldErrors({});
    if (editAddress) {
      populateForEdit(editAddress);
    } else {
      resetForm();
    }
  }, [open, editAddress, populateForEdit, resetForm]);

  const handleClose = () => {
    resetForm();
    setFieldErrors({});
    onClose();
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.full_name.trim()) errors.full_name = t("label.full_name");
    if (!form.phone.trim()) errors.phone = t("label.phone");
    if (!form.country.trim()) errors.country = t("label.country");
    if (!form.state.trim()) errors.state = t("label.state");
    if (!form.city.trim()) errors.city = t("label.city");
    if (!form.address.trim()) errors.address = t("label.street_address");
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const saved = await save();
      if (saved) {
        toast.success(t("label.address"));
        onSaved(saved);
        handleClose();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3">
      <div className="w-full max-w-3xl rounded-xl bg-white my-8">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4">
          <h3 className="text-lg font-bold capitalize">{t("label.address")}</h3>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 text-danger hover:opacity-80"
            aria-label={t("button.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1 block">
                {t("label.full_name")} <span className="text-danger">*</span>
              </Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className={fieldErrors.full_name ? "border-danger" : ""}
                required
              />
            </div>

            <div>
              <Label className="mb-1 block">{t("label.email")}</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3">
                <CountryCodeSelect
                  label={t("label.phone")}
                  value={form.country_code}
                  onChange={(v) => setForm({ ...form, country_code: v })}
                  codes={countryCodes}
                  required
                />
                <div>
                  <Label className="mb-1 block opacity-0 pointer-events-none sm:block">.</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: phoneDigitsOnly(e.target.value) })}
                    className={fieldErrors.phone ? "border-danger" : ""}
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="mb-1 block">
                {t("label.country")} <span className="text-danger">*</span>
              </Label>
              <select
                value={form.country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className={`w-full h-11 rounded-lg border px-3 text-sm capitalize ${fieldErrors.country ? "border-danger" : "border-border"}`}
                required
              >
                <option value="">--</option>
                {countries.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label className="mb-1 block">
                {t("label.state")} <span className="text-danger">*</span>
              </Label>
              <select
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
                disabled={!form.country || loadingLocations}
                className={`w-full h-11 rounded-lg border px-3 text-sm capitalize ${fieldErrors.state ? "border-danger" : "border-border"}`}
                required
              >
                <option value="">--</option>
                {states.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label className="mb-1 block">
                {t("label.city")} <span className="text-danger">*</span>
              </Label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                disabled={!form.state || loadingLocations}
                className={`w-full h-11 rounded-lg border px-3 text-sm capitalize ${fieldErrors.city ? "border-danger" : "border-border"}`}
                required
              >
                <option value="">--</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label className="mb-1 block">{t("label.zip_code")}</Label>
              <Input
                value={form.zip_code}
                onChange={(e) => setForm({ ...form, zip_code: e.target.value })}
              />
            </div>

            <div>
              <Label className="mb-1 block">
                {t("label.street_address")} <span className="text-danger">*</span>
              </Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={fieldErrors.address ? "border-danger" : ""}
                required
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-3 pt-2">
              <Button type="submit" disabled={submitting} className="rounded-full px-8 h-12">
                {submitting ? "..." : t("button.save_address")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                className="rounded-full px-8 h-12"
              >
                {t("button.cancel")}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
