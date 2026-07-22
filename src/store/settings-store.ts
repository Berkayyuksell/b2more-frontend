"use client";

import { create } from "zustand";
import type { SiteSetting } from "@/types";

interface SettingsState {
  setting: SiteSetting | null;
  setSetting: (setting: SiteSetting) => void;
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  setting: null,
  setSetting: (setting) => set({ setting }),
}));
