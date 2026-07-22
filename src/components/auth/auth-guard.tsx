"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { PUBLIC_ROUTES, AUTH_EXEMPT_PREFIXES, ADMIN_ROUTE_PREFIX } from "@/lib/constants";
import { isAdminUser, hasPermission, getAdminPermissionUrl } from "@/lib/permissions";
import { PageLoader } from "@/components/ui/spinner";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const permissions = useAuthStore((s) => s.permissions);
  const defaultPermission = useAuthStore((s) => s.defaultPermission);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setReady(true));
    if (useAuthStore.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);

  const isPublic =
    PUBLIC_ROUTES.includes(pathname) ||
    AUTH_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p));

  const isAdminRoute = pathname.startsWith(ADMIN_ROUTE_PREFIX);

  useEffect(() => {
    if (!ready) return;

    if (!isAuthenticated && !isPublic) {
      router.replace("/login");
      return;
    }

    if (isAuthenticated && pathname === "/login") {
      router.replace(isAdminUser(user, defaultPermission) ? `/admin/${defaultPermission?.url || "dashboard"}` : "/home");
      return;
    }

    if (isAdminRoute && isAuthenticated) {
      if (!isAdminUser(user, defaultPermission)) {
        router.replace("/home");
        return;
      }

      const permissionUrl = getAdminPermissionUrl(pathname);
      if (!hasPermission(permissions, permissionUrl)) {
        router.replace(`/admin/${defaultPermission?.url || "dashboard"}`);
      }
    }
  }, [ready, isAuthenticated, isPublic, isAdminRoute, pathname, router, user, permissions, defaultPermission]);

  if (!ready || (!isAuthenticated && !isPublic)) {
    return <PageLoader />;
  }

  return <>{children}</>;
}
