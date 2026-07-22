"use client";

import { use } from "react";
import { LanguageShowPage } from "@/components/admin/settings/language-show-page";

export default function LanguageShowRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <LanguageShowPage languageId={Number(id)} />;
}
