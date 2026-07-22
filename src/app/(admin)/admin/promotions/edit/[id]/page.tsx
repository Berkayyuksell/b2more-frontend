"use client";

import { use } from "react";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { PromotionForm } from "@/components/admin/promotion-form";

export default function EditPromotionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Kampanyalar", href: "/admin/promotions" },
        { label: "Düzenle" },
      ]} />
      <PromotionForm promotionId={id} />
    </div>
  );
}
