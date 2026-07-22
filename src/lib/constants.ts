export const ORDER_TYPE = {
  DELIVERY: 5,
  PICK_UP: 10,
} as const;

export const SOURCE = {
  WEB: 5,
} as const;

export const MENU_SECTION = {
  SUPPORT: 1,
  LEGAL: 2,
  IMPORTANT_INFO: 3,
} as const;

export const PAGE_STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
} as const;

export const ACTIVITY = {
  ENABLE: 5,
  DISABLE: 10,
} as const;

export const PUBLIC_ROUTES = [
  "/login",
  "/forgot-password",
  "/forgot-password/verify",
  "/forgot-password/reset-password",
];

export const AUTH_EXEMPT_PREFIXES = ["/page/", "/pages/"];

export const ADMIN_ROUTE_PREFIX = "/admin";
