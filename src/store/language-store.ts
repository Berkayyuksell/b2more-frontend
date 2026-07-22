"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppLanguage } from "@/types";

interface LanguageState {
  languages: AppLanguage[];
  currentLanguageId: number | null;
  currentLanguageCode: string | null;
  displayMode: number | null;
  languageReady: boolean;
  setLanguages: (languages: AppLanguage[]) => void;
  setLanguage: (id: number, code: string, displayMode?: number) => void;
  setLanguageReady: (ready: boolean) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      languages: [],
      currentLanguageId: null,
      currentLanguageCode: null,
      displayMode: null,
      languageReady: false,
      setLanguages: (languages) => set({ languages }),
      setLanguage: (id, code, displayMode) =>
        set({
          currentLanguageId: id,
          currentLanguageCode: code,
          displayMode: displayMode ?? null,
        }),
      setLanguageReady: (ready) => set({ languageReady: ready }),
    }),
    {
      name: "b2more-language",
      partialize: (state) => ({
        currentLanguageId: state.currentLanguageId,
        currentLanguageCode: state.currentLanguageCode,
        displayMode: state.displayMode,
      }),
    },
  ),
);
