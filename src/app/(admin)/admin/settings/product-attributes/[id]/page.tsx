"use client";

import { use } from "react";
import { ProductAttributeOptionsPage } from "@/components/admin/settings/product-attribute-options-page";

export default function ProductAttributeOptionsRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <ProductAttributeOptionsPage attributeId={id} />;
}
