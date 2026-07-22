"use client";

import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { CustomerForm } from "@/components/admin/customer-form";

export default function CreateCustomerPage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Müşteriler", href: "/admin/customers" },
        { label: "Müşteri Ekle" },
      ]} />
      <CustomerForm />
    </div>
  );
}
