"use client";

import { use } from "react";
import { SettingsSectionPage } from "@/components/admin/settings/settings-section-page";

export default function SettingsSectionRoute({ params }: { params: Promise<{ section: string }> }) {
  const { section } = use(params);
  return <SettingsSectionPage section={section} />;
}
