"use client";

import { useMemo } from "react";
import type { CountryCode } from "@/types";
import { Label } from "@/components/ui/label";

interface Props {
  label?: string;
  value: string;
  onChange: (callingCode: string) => void;
  codes: CountryCode[];
  required?: boolean;
  error?: string;
  className?: string;
}

/** Admin/frontend country-code API returns country_code, not id. */
export function normalizeCountryCodes(raw: Record<string, unknown>[]): CountryCode[] {
  return raw
    .map((item, index) => ({
      id: String(item.country_code ?? item.code ?? item.id ?? index),
      calling_code: String(item.calling_code ?? ""),
      flag_emoji: String(item.flag_emoji ?? ""),
      code: String(item.country_code ?? item.code ?? ""),
      country_name: item.country_name != null ? String(item.country_name) : undefined,
    }))
    .filter((c) => c.calling_code);
}

export function CountryCodeSelect({
  label = "Ülke Kodu",
  value,
  onChange,
  codes,
  required,
  error,
  className,
}: Props) {
  const options = useMemo(() => normalizeCountryCodes(codes as unknown as Record<string, unknown>[]), [codes]);

  return (
    <div className={className}>
      {label && (
        <Label className="mb-1 block text-sm">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </Label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 rounded-lg border px-3 text-sm ${error ? "border-danger" : "border-border"}`}
      >
        <option value="">Seçin</option>
        {options.map((c) => (
          <option key={c.id} value={c.calling_code}>
            {c.flag_emoji} {c.calling_code}
            {c.country_name ? ` (${c.country_name})` : ""}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}

export function resolveDefaultCallingCode(
  codes: CountryCode[],
  companyCountryCode?: unknown,
): string {
  const normalized = normalizeCountryCodes(codes as unknown as Record<string, unknown>[]);
  if (!normalized.length) return "+90";
  const raw = companyCountryCode != null ? String(companyCountryCode) : "";
  if (raw) {
    const byCode = normalized.find((c) => c.code === raw || c.calling_code === raw);
    if (byCode) return byCode.calling_code;
  }
  return normalized[0].calling_code;
}

export function resolveStoredCallingCode(stored: string, codes: CountryCode[]): string {
  if (!stored) return "";
  const normalized = normalizeCountryCodes(codes as unknown as Record<string, unknown>[]);
  const exact = normalized.find((c) => c.calling_code === stored);
  if (exact) return exact.calling_code;

  const digits = stored.replace(/\D/g, "");
  if (!digits) return stored;

  const byDigits = normalized.find((c) => c.calling_code.replace(/\D/g, "") === digits);
  return byDigits?.calling_code || stored;
}
