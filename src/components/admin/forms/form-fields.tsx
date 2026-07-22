"use client";

import { Label } from "@/components/ui/label";
import { firstFieldError, type FieldErrors } from "@/lib/form-errors";

export function FieldError({ errors, field }: { errors: FieldErrors; field: string }) {
  const msg = firstFieldError(errors, field);
  if (!msg) return null;
  return <p className="text-xs text-danger mt-1">{msg}</p>;
}

export function RadioGroup({
  label,
  name,
  value,
  onChange,
  options,
  required,
}: {
  label: string;
  name: string;
  value: number;
  onChange: (v: number) => void;
  options: { value: number; label: string }[];
  required?: boolean;
}) {
  return (
    <div>
      <Label className="mb-2 block text-sm">
        {label}
        {required && <span className="text-danger ml-0.5">*</span>}
      </Label>
      <div className="flex flex-wrap gap-4">
        {options.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={Number(value) === Number(opt.value)}
              onChange={() => onChange(opt.value)}
              className="accent-primary"
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}

export function FormSelect({
  label,
  value,
  onChange,
  options,
  required,
  error,
  placeholder = "Seçin",
}: {
  label: string;
  value: string | number | "";
  onChange: (v: string) => void;
  options: { value: string | number; label: string }[];
  required?: boolean;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <Label className="mb-1 block text-sm">
        {label}
        {required && <span className="text-danger ml-0.5">*</span>}
      </Label>
      <select
        value={value === null || value === undefined ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 rounded-lg border px-3 text-sm ${error ? "border-danger" : "border-border"}`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
