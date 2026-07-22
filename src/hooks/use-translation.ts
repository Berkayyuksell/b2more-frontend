"use client";

import { useCallback } from "react";
import { translate } from "@/lib/i18n";
import { useLanguageStore } from "@/store/language-store";

export function useTranslation() {
  const locale = useLanguageStore((s) => s.currentLanguageCode);

  const t = useCallback((key: string) => translate(key, locale), [locale]);

  return { t, locale: locale || "tr" };
}
