"use client";

import { useParams } from "next/navigation";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { PurchaseForm } from "@/components/admin/purchase-form";

export default function EditPurchasePage() {
  const params = useParams();
  const id = params.id as string;
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Satın Alma", href: "/admin/purchase" },
        { label: "Düzenle" },
      ]} />
      <PurchaseForm purchaseId={id} />
    </div>
  );
}
