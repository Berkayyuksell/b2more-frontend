"use client";

import { adminEmployeeApi } from "@/lib/admin-api";
import { UserShowPage } from "@/components/admin/user-show-page";

export default function EmployeeShowPage() {
  return <UserShowPage kind="employee" api={adminEmployeeApi} />;
}
