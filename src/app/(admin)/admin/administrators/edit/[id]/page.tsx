"use client";

import { useParams } from "next/navigation";
import { adminAdministratorApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { UserForm } from "@/components/admin/user-form";

export default function EditAdministratorPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Yöneticiler", href: "/admin/administrators" },
        { label: "Düzenle" },
      ]} />
      <UserForm
        kind="administrator"
        userId={id}
        api={adminAdministratorApi}
        listPath="/admin/administrators"
        title="Yönetici"
      />
    </div>
  );
}
