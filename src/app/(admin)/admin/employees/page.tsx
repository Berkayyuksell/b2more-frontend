"use client";

import { adminEmployeeApi } from "@/lib/admin-api";
import { UserListPage } from "@/components/admin/user-list-page";

export default function AdminEmployeesPage() {
  return <UserListPage kind="employee" api={adminEmployeeApi} />;
}
