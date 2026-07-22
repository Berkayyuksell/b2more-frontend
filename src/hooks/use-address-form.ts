"use client";

import { useCallback, useEffect, useState } from "react";
import { checkoutApi, contentApi, locationApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { resolveDefaultCallingCode, normalizeCountryCodes } from "@/components/admin/forms/country-code-select";
import type { Address, City, Country, CountryCode, State } from "@/types";

export interface AddressFormValues {
  full_name: string;
  email: string;
  country_code: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  zip_code: string;
  address: string;
}

const emptyForm: AddressFormValues = {
  full_name: "",
  email: "",
  country_code: "",
  phone: "",
  country: "",
  state: "",
  city: "",
  zip_code: "",
  address: "",
};

export function useAddressForm() {
  const setting = useSettingsStore((s) => s.setting);
  const [form, setForm] = useState<AddressFormValues>(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    locationApi.countries().then((res) => setCountries(res.data || [])).catch(() => {});
    contentApi.countryCodes().then((res) => {
      const codes = normalizeCountryCodes((res.data || []) as unknown as Record<string, unknown>[]);
      setCountryCodes(codes);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialized || countryCodes.length === 0) return;

    const defaultCode = resolveDefaultCallingCode(
      countryCodes,
      setting?.company_country_code,
    );

    setForm((prev) => ({
      ...prev,
      country_code: prev.country_code || defaultCode,
    }));
    setInitialized(true);
  }, [countryCodes, setting?.company_country_code, initialized]);

  const loadStates = useCallback(async (countryName: string) => {
    if (!countryName) {
      setStates([]);
      return;
    }
    setLoadingLocations(true);
    try {
      const res = await locationApi.statesByCountry(countryName);
      setStates(res.data || []);
    } catch {
      setStates([]);
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  const loadCities = useCallback(async (stateName: string) => {
    if (!stateName) {
      setCities([]);
      return;
    }
    setLoadingLocations(true);
    try {
      const res = await locationApi.citiesByState(stateName);
      setCities(res.data || []);
    } catch {
      setCities([]);
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  const handleCountryChange = useCallback(
    async (countryName: string) => {
      setForm((prev) => ({ ...prev, country: countryName, state: "", city: "" }));
      setCities([]);
      await loadStates(countryName);
    },
    [loadStates],
  );

  const handleStateChange = useCallback(
    async (stateName: string) => {
      setForm((prev) => ({ ...prev, state: stateName, city: "" }));
      await loadCities(stateName);
    },
    [loadCities],
  );

  const resetForm = useCallback(() => {
    const defaultCode = resolveDefaultCallingCode(
      countryCodes,
      setting?.company_country_code,
    );
    setEditId(null);
    setForm({ ...emptyForm, country_code: defaultCode });
    setStates([]);
    setCities([]);
  }, [countryCodes, setting?.company_country_code]);

  const populateForEdit = useCallback(
    async (address: Address) => {
      setEditId(address.id);
      setForm({
        full_name: address.full_name || "",
        email: address.email || "",
        country_code: address.country_code || "",
        phone: address.phone || "",
        country: address.country || "",
        state: address.state || "",
        city: address.city || "",
        zip_code: address.zip_code || "",
        address: address.address || "",
      });

      if (address.country) {
        await loadStates(address.country);
      }
      if (address.state) {
        await loadCities(address.state);
      }
    },
    [loadStates, loadCities],
  );

  const save = useCallback(async () => {
    if (editId) {
      const res = await checkoutApi.updateAddress(editId, form);
      return res.data;
    }
    const res = await checkoutApi.createAddress(form);
    return res.data;
  }, [editId, form]);

  return {
    form,
    setForm,
    editId,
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
  };
}
