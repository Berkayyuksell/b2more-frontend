import axios from "axios";
import type { ApiError } from "@/types";

export type FieldErrors = Record<string, string[]>;

export function parseFieldErrors(error: unknown): FieldErrors {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data?.errors) {
    const raw = error.response.data.errors;
    const out: FieldErrors = {};
    Object.entries(raw).forEach(([k, v]) => {
      if (Array.isArray(v)) out[k] = v;
      else if (typeof v === "string") out[k] = [v];
    });
    return out;
  }
  return {};
}

export function firstFieldError(errors: FieldErrors | undefined, field: string): string | undefined {
  return errors?.[field]?.[0];
}

export function flattenCategories(
  nodes: Record<string, unknown>[],
  depth = 0
): { id: number; label: string }[] {
  const result: { id: number; label: string }[] = [];
  for (const node of nodes) {
    const id = Number(node.id);
    const label = String(node.option || node.name || id);
    result.push({ id, label: `${"— ".repeat(depth)}${label}` });
    const children = node.children as Record<string, unknown>[] | undefined;
    if (children?.length) result.push(...flattenCategories(children, depth + 1));
  }
  return result;
}
