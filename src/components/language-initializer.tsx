"use client";

import { useEffect } from "react";
import { setLocale as setApiLocale } from "@/lib/api";
import { applyDocumentLocale } from "@/lib/i18n";
import { ACTIVITY } from "@/lib/admin-enums";
import { contentApi } from "@/lib/services";
import { useLanguageStore } from "@/store/language-store";
import { useSettingsStore } from "@/store/settings-store";

export function LanguageInitializer() {
  const setting = useSettingsStore((s) => s.setting);
  const currentLanguageId = useLanguageStore((s) => s.currentLanguageId);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const setLanguages = useLanguageStore((s) => s.setLanguages);
  const setLanguageReady = useLanguageStore((s) => s.setLanguageReady);

  useEffect(() => {
    setLanguageReady(false);
  }, [setLanguageReady]);

  useEffect(() => {
    let cancelled = false;

    async function initLanguage() {
      if (!setting) return;

      try {
        const listRes = await contentApi.languages({ status: ACTIVITY.ENABLE });
        if (!cancelled) setLanguages(listRes.data || []);
      } catch {
        // ignore list errors
      }

      const languageId = currentLanguageId || setting.site_default_language;
      if (!languageId) {
        if (!cancelled) setLanguageReady(true);
        return;
      }

      try {
        const res = await contentApi.languageShow(languageId);
        const lang = res.data;
        if (cancelled || !lang) return;

        setLanguage(lang.id, lang.code, lang.display_mode);
        setApiLocale(lang.code);
        applyDocumentLocale(lang.code, lang.display_mode);
      } catch {
        const code = useLanguageStore.getState().currentLanguageCode;
        if (!cancelled && code) {
          setApiLocale(code);
          applyDocumentLocale(code, useLanguageStore.getState().displayMode ?? undefined);
        }
      } finally {
        if (!cancelled) setLanguageReady(true);
      }
    }

    initLanguage();

    return () => {
      cancelled = true;
    };
  }, [setting, currentLanguageId, setLanguage, setLanguages, setLanguageReady]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!useLanguageStore.getState().languageReady) {
        useLanguageStore.getState().setLanguageReady(true);
      }
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, []);

  return null;
}
