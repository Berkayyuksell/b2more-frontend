"use client";

import { adminEmployeeApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { UserForm } from "@/components/admin/user-form";

export default function CreateEmployeePage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Çalışanlar", href: "/admin/employees" },
        { label: "Çalışan Ekle" },
      ]} />
      <UserForm
        kind="employee"
        api={adminEmployeeApi}
        listPath="/admin/employees"
        title="Çalışan"
      />
    </div>
  );
}
