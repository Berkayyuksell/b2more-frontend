import { STATUS } from "@/lib/admin-enums";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, labels }: { status: number; labels?: Record<number, string> }) {
  const text = labels?.[status] ?? (status === STATUS.ACTIVE ? "Aktif" : "Pasif");
  const active = status === STATUS.ACTIVE;
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
        active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      )}
    >
      {text}
    </span>
  );
}
