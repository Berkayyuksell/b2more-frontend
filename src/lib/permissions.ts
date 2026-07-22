import type { Permission, User } from "@/types";

export const ROLE = {
  ADMIN: 1,
  CUSTOMER: 2,
  MANAGER: 3,
  POS_OPERATOR: 4,
  STUFF: 5,
} as const;

export function isCustomer(user: User | null): boolean {
  return !user || user.role_id === ROLE.CUSTOMER;
}

export function isAdminUser(user: User | null, defaultPermission?: Permission | null): boolean {
  return !!user && user.role_id !== ROLE.CUSTOMER && !!defaultPermission?.url;
}

export function hasPermission(
  permissions: Permission[],
  permissionUrl: string
): boolean {
  return permissions.some((p) => p.url === permissionUrl && p.access);
}

/** Sub-permission check e.g. products_create, customers_edit */
export function canDo(
  permissions: Permission[],
  permissionName: string
): boolean {
  return permissions.some((p) => p.name === permissionName && p.access);
}

export function getAdminPermissionUrl(pathname: string): string {
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0];
  if (!segment) return "dashboard";
  // settings sub-routes all use "settings" permission
  if (segment === "settings") return "settings";
  return segment;
}

export function getPermissionByUrl(
  permissions: Permission[],
  permissionUrl: string
): Permission | undefined {
  return permissions.find((p) => p.url === permissionUrl);
}

export function getPostLoginRedirect(
  user: User,
  defaultPermission?: Permission | null
): string {
  if (isAdminUser(user, defaultPermission)) {
    const url = defaultPermission?.url || "dashboard";
    return `/admin/${url}`;
  }
  return "/home";
}
