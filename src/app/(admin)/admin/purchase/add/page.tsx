"use client";

import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { PurchaseForm } from "@/components/admin/purchase-form";

export default function CreatePurchasePage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Satın Alma", href: "/admin/purchase" },
        { label: "Ekle" },
      ]} />
      <PurchaseForm />
    </div>
  );
}
