"use client";

import { use } from "react";
import { PromotionShowPage } from "@/components/admin/promotion-show-page";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PromotionShowPage id={id} />;
}
