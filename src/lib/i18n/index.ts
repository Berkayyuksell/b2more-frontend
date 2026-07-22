import tr from "@/messages/tr.json";
import en from "@/messages/en.json";
import es from "@/messages/ES.json";

export const DISPLAY_MODE = {
  LTR: 5,
  RTL: 10,
} as const;

type MessageTree = Record<string, unknown>;

const messages: Record<string, MessageTree> = {
  tr: tr as MessageTree,
  en: en as MessageTree,
  ES: es as MessageTree,
  es: es as MessageTree,
};

export function resolveLocale(code: string | null | undefined): string {
  if (!code) return "tr";
  if (messages[code]) return code;
  const lower = code.toLowerCase();
  if (messages[lower]) return lower;
  if (lower === "es" && messages.ES) return "ES";
  return "tr";
}

export function translate(key: string, locale: string | null | undefined): string {
  const resolved = resolveLocale(locale);
  const parts = key.split(".");
  let node: unknown = messages[resolved];

  for (const part of parts) {
    if (!node || typeof node !== "object" || !(part in (node as MessageTree))) {
      return key;
    }
    node = (node as MessageTree)[part];
  }

  return typeof node === "string" ? node : key;
}

export function applyDocumentLocale(code: string, displayMode?: number) {
  if (typeof document === "undefined") return;
  const resolved = resolveLocale(code);
  document.documentElement.lang = resolved.toLowerCase();
  document.documentElement.dir = displayMode === DISPLAY_MODE.RTL ? "rtl" : "ltr";
}
