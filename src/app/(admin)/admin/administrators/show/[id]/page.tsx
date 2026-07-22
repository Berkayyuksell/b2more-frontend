"use client";

import { adminAdministratorApi } from "@/lib/admin-api";
import { UserShowPage } from "@/components/admin/user-show-page";

export default function AdministratorShowPage() {
  return <UserShowPage kind="administrator" api={adminAdministratorApi} />;
}
