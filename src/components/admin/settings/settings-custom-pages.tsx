"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SettingsCrudPage } from "@/components/admin/settings/settings-crud-page";
import type { SettingsCrudModule } from "@/lib/admin-settings-config";
import { STATUS } from "@/lib/admin-enums";

const LOCATION_MODULES: Record<string, SettingsCrudModule> = {
  countries: {
    type: "crud",
    title: "Ülkeler",
    apiPath: "admin/country",
    columns: [
      { key: "name", label: "Ad" },
      { key: "code", label: "Kod" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "code", label: "Kod", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", code: "", status: STATUS.ACTIVE },
    addLabel: "Ülke Ekle",
  },
  states: {
    type: "crud",
    title: "Eyaletler / İller",
    apiPath: "admin/state",
    columns: [
      { key: "name", label: "Ad" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "country_id", label: "Ülke ID", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", country_id: "", status: STATUS.ACTIVE },
    addLabel: "Eyalet Ekle",
  },
  cities: {
    type: "crud",
    title: "Şehirler",
    apiPath: "admin/city",
    columns: [
      { key: "name", label: "Ad" },
      { key: "status", label: "Durum", type: "status" },
    ],
    formFields: [
      { key: "name", label: "Ad", required: true },
      { key: "state_id", label: "Eyalet ID", required: true },
      { key: "status", label: "Durum", type: "status", required: true },
    ],
    defaults: { name: "", state_id: "", status: STATUS.ACTIVE },
    addLabel: "Şehir Ekle",
  },
};

const ANALYTICS_MODULE: SettingsCrudModule = {
  type: "crud",
  title: "Analitik",
  apiPath: "admin/setting/analytic",
  columns: [{ key: "name", label: "Ad" }],
  formFields: [{ key: "name", label: "Ad", required: true }],
  defaults: { name: "" },
  addLabel: "Analitik Ekle",
};

export function SettingsLocationPage() {
  const [tab, setTab] = useState<keyof typeof LOCATION_MODULES>("countries");
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {Object.entries(LOCATION_MODULES).map(([key, mod]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as keyof typeof LOCATION_MODULES)}
            className={cn(
              "px-4 h-10 rounded-lg text-sm font-medium border transition",
              tab === key ? "bg-primary text-white border-primary" : "bg-white border-border"
            )}
          >
            {mod.title}
          </button>
        ))}
      </div>
      <SettingsCrudPage config={LOCATION_MODULES[tab]} />
    </div>
  );
}

export function SettingsAnalyticsPage() {
  return <SettingsCrudPage config={ANALYTICS_MODULE} />;
}
