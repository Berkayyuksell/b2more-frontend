"use client";

import { use } from "react";
import { RolePermissionsPage } from "@/components/admin/settings/role-permissions-page";

export default function RolePermissionsRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <RolePermissionsPage roleId={id} />;
}
