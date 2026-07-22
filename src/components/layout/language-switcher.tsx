"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { setLocale as setApiLocale } from "@/lib/api";
import { applyDocumentLocale } from "@/lib/i18n";
import { contentApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { useLanguageStore } from "@/store/language-store";
import { ACTIVITY } from "@/lib/admin-enums";
import { getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AppLanguage } from "@/types";

interface LanguageSwitcherProps {
  variant?: "default" | "header";
  /** Vue frontend reloads on change; Vue admin updates i18n in place */
  reloadOnChange?: boolean;
}

export function LanguageSwitcher({
  variant = "default",
  reloadOnChange = false,
}: LanguageSwitcherProps) {
  const setting = useSettingsStore((s) => s.setting);
  const languages = useLanguageStore((s) => s.languages);
  const currentLanguageId = useLanguageStore((s) => s.currentLanguageId);
  const setLanguages = useLanguageStore((s) => s.setLanguages);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (languages.length > 0) return;

    contentApi.languages({ status: ACTIVITY.ENABLE })
      .then((res) => setLanguages((res.data || []) as AppLanguage[]))
      .catch(() => {});
  }, [languages.length, setLanguages]);

  if (setting?.site_language_switch !== ACTIVITY.ENABLE || languages.length === 0) {
    return null;
  }

  const current = languages.find((l) => l.id === currentLanguageId) || languages[0];

  const handleChange = async (lang: AppLanguage) => {
    setLanguage(lang.id, lang.code, lang.display_mode);
    setApiLocale(lang.code);
    applyDocumentLocale(lang.code, lang.display_mode);
    setOpen(false);

    try {
      await contentApi.languageShow(lang.id);
    } catch {
      // continue with selected locale
    }

    if (reloadOnChange) {
      window.location.reload();
    }
  };

  if (variant === "header") {
    return (
      <div className="relative group w-10">
        <button
          type="button"
          className="flex items-center justify-center py-5 w-10"
          aria-label="Language"
        >
          {current.image ? (
            <Image src={getImageUrl(current.image)} alt={current.code} width={20} height={20} className="w-5 h-5 rounded-full" unoptimized />
          ) : (
            <Globe className="h-5 w-5" />
          )}
        </button>
        <ul className="absolute right-0 top-full pt-3 w-28 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 origin-top scale-y-95 group-hover:scale-y-100 shadow-[0_8px_40px_rgba(23,31,70,0.12)] rounded-lg z-50 p-1.5 bg-white">
          {languages.map((lang) => (
            <li key={lang.id}>
              <button
                type="button"
                onClick={() => handleChange(lang)}
                className="flex w-full items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold uppercase hover:bg-surface transition-colors"
              >
                {lang.image ? (
                  <Image src={getImageUrl(lang.image)} alt="" width={16} height={16} className="w-4 h-4 rounded-full flex-shrink-0" unoptimized />
                ) : (
                  <Globe className="h-4 w-4" />
                )}
                {lang.code}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn("p-2 hover:bg-accent rounded-lg transition-colors flex items-center gap-1")}
        aria-label="Language"
      >
        {current.image ? (
          <Image src={getImageUrl(current.image)} alt={current.code} width={20} height={20} className="rounded-full" unoptimized />
        ) : (
          <Globe className="h-5 w-5" />
        )}
        <span className="hidden md:inline text-xs font-medium capitalize text-heading ml-1">
          {current.name}
        </span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 top-full mt-2 z-50 min-w-[180px] rounded-lg border border-border bg-white py-1.5 shadow-lg">
            {languages.map((lang) => (
              <li key={lang.id}>
                <button
                  type="button"
                  onClick={() => handleChange(lang)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors"
                >
                  {lang.image ? (
                    <Image src={getImageUrl(lang.image)} alt="" width={16} height={16} className="rounded-full" unoptimized />
                  ) : (
                    <Globe className="h-4 w-4" />
                  )}
                  <span className="capitalize font-medium">{lang.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
