"use client";

import { adminAdministratorApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { UserForm } from "@/components/admin/user-form";

export default function CreateAdministratorPage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Yöneticiler", href: "/admin/administrators" },
        { label: "Yönetici Ekle" },
      ]} />
      <UserForm
        kind="administrator"
        api={adminAdministratorApi}
        listPath="/admin/administrators"
        title="Yönetici"
      />
    </div>
  );
}
