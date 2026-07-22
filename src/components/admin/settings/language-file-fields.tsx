"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function buildFormPostFromFileText(
  data: unknown,
  formPost: Record<string, string> = {},
): Record<string, string> {
  if (Array.isArray(data)) {
    data.forEach((item) => buildFormPostFromFileText(item, formPost));
    return formPost;
  }
  if (data && typeof data === "object") {
    Object.values(data).forEach((value) => buildFormPostFromFileText(value, formPost));
    return formPost;
  }
  if (typeof data === "string") {
    const key = data.replace(/ /g, "_");
    formPost[key] = data;
  }
  return formPost;
}

interface LanguageFileFieldsProps {
  text: unknown;
  formPost: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

export function LanguageFileFields({ text, formPost, onChange }: LanguageFileFieldsProps) {
  if (text && typeof text === "object") {
    const items = Array.isArray(text) ? text : Object.values(text);
    return (
      <>
        {items.map((item, index) => (
          <LanguageFileFields
            key={index}
            text={item}
            formPost={formPost}
            onChange={onChange}
          />
        ))}
      </>
    );
  }

  if (typeof text !== "string") return null;

  const key = text.replace(/ /g, "_");

  return (
    <div className="sm:col-span-2">
      <Label className="mb-1 block text-sm capitalize">{text}</Label>
      <Input
        value={formPost[key] ?? text}
        onChange={(e) => onChange(key, e.target.value)}
      />
    </div>
  );
}
