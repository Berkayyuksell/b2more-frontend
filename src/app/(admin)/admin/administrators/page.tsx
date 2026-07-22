"use client";

import { adminAdministratorApi } from "@/lib/admin-api";
import { UserListPage } from "@/components/admin/user-list-page";

export default function AdminAdministratorsPage() {
  return <UserListPage kind="administrator" api={adminAdministratorApi} />;
}
