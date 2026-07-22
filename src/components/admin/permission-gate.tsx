"use client";

import { useAuthStore } from "@/store/auth-store";
import { canDo } from "@/lib/permissions";

export function PermissionGate({
  permission,
  children,
  fallback = null,
}: {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const permissions = useAuthStore((s) => s.permissions);
  if (!canDo(permissions, permission)) return <>{fallback}</>;
  return <>{children}</>;
}
