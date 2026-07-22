"use client";

import { useParams } from "next/navigation";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { CustomerForm } from "@/components/admin/customer-form";

export default function EditCustomerPage() {
  const params = useParams();
  const id = params.id as string;
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Müşteriler", href: "/admin/customers" },
        { label: "Düzenle" },
      ]} />
      <CustomerForm customerId={id} />
    </div>
  );
}
