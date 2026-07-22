"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { adminProductApi } from "@/lib/admin-api";

export type TranslationForm = Record<number, { name: string }>;

export interface TranslationItem {
  language_id: number;
  language_code?: string;
  name?: string;
}

interface Props {
  value: TranslationForm;
  onChange: (value: TranslationForm) => void;
  placeholder?: string;
}

export function buildTranslationsPayload(forms: TranslationForm): string {
  const arr = Object.entries(forms)
    .filter(([, v]) => v.name.trim())
    .map(([languageId, v]) => ({ language_id: Number(languageId), name: v.name.trim() }));
  return JSON.stringify(arr);
}

export function mapTranslationsToForm(
  translations: TranslationItem[] | undefined,
  languageIds: number[],
): TranslationForm {
  const forms: TranslationForm = {};
  languageIds.forEach((id) => {
    const existing = translations?.find((t) => Number(t.language_id) === id);
    forms[id] = { name: existing?.name || "" };
  });
  return forms;
}

export function SettingsTranslationsFields({ value, onChange, placeholder }: Props) {
  const [languages, setLanguages] = useState<{ id: number; code: string }[]>([]);
  const [activeLang, setActiveLang] = useState<number | null>(null);

  useEffect(() => {
    adminProductApi
      .languages()
      .then((res) => {
        const langs = (res.data || [])
          .map((l) => ({ id: Number(l.id), code: String(l.code || "") }))
          .filter((l) => l.code.toLowerCase() !== "tr");
        setLanguages(langs);
        if (langs.length > 0) setActiveLang(langs[0].id);
      })
      .catch(() => {});
  }, []);

  if (languages.length === 0) return null;

  return (
    <div className="sm:col-span-2 rounded-lg border border-border bg-surface/40 p-4">
      <h4 className="text-sm font-semibold mb-3 text-heading">Çeviriler</h4>
      <div className="flex flex-wrap gap-2 mb-3">
        {languages.map((lang) => (
          <button
            key={lang.id}
            type="button"
            onClick={() => setActiveLang(lang.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
              activeLang === lang.id
                ? "bg-primary text-white border-primary"
                : "bg-white text-muted border-border hover:bg-surface"
            }`}
          >
            {lang.code.toUpperCase()}
          </button>
        ))}
      </div>
      {activeLang != null && (
        <div>
          <Label className="mb-1 block text-sm">
            Ad ({languages.find((l) => l.id === activeLang)?.code.toUpperCase()})
          </Label>
          <Input
            value={value[activeLang]?.name || ""}
            onChange={(e) =>
              onChange({
                ...value,
                [activeLang]: { name: e.target.value },
              })
            }
            placeholder={placeholder}
          />
        </div>
      )}
    </div>
  );
}
