"use client";

import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { PromotionForm } from "@/components/admin/promotion-form";

export default function CreatePromotionPage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Kampanyalar", href: "/admin/promotions" },
        { label: "Ekle" },
      ]} />
      <PromotionForm />
    </div>
  );
}
