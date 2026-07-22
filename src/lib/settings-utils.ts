import { ACTIVITY } from "@/lib/constants";

export function isSettingEnabled(value: unknown): boolean {
  return Number(value) === ACTIVITY.ENABLE;
}
