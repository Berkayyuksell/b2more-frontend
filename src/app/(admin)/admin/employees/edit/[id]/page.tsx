"use client";

import { useParams } from "next/navigation";
import { adminEmployeeApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { UserForm } from "@/components/admin/user-form";

export default function EditEmployeePage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Çalışanlar", href: "/admin/employees" },
        { label: "Düzenle" },
      ]} />
      <UserForm
        kind="employee"
        userId={id}
        api={adminEmployeeApi}
        listPath="/admin/employees"
        title="Çalışan"
      />
    </div>
  );
}
