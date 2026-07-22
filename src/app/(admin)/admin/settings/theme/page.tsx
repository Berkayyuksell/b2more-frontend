"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { ImageFileField } from "@/components/admin/forms/image-file-field";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { useSettingsStore } from "@/store/settings-store";

const LOGOS = [
  { key: "theme_logo", label: "Ana Logo", hint: "Önerilen boyut: 128×43 px · PNG veya JPG" },
  { key: "theme_favicon_logo", label: "Favicon", hint: "Önerilen boyut: 120×120 px · PNG veya JPG" },
  { key: "theme_footer_logo", label: "Footer Logo", hint: "Önerilen boyut: 144×48 px · PNG veya JPG" },
] as const;

type LogoKey = (typeof LOGOS)[number]["key"];

export default function ThemeSettingsPage() {
  const setSetting = useSettingsStore((s) => s.setSetting);
  const setting = useSettingsStore((s) => s.setting);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previews, setPreviews] = useState<Record<LogoKey, string>>({
    theme_logo: "",
    theme_favicon_logo: "",
    theme_footer_logo: "",
  });
  const [files, setFiles] = useState<Partial<Record<LogoKey, File>>>({});

  const loadTheme = useCallback(() => {
    return adminSettingsApi.theme.get().then((res) => {
      const d = res.data as Record<string, string>;
      setPreviews({
        theme_logo: d.theme_logo || "",
        theme_favicon_logo: d.theme_favicon_logo || "",
        theme_footer_logo: d.theme_footer_logo || "",
      });
    });
  }, []);

  useEffect(() => {
    loadTheme().finally(() => setLoading(false));
  }, [loadTheme]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Object.keys(files).length) {
      toast.error("En az bir logo seçin");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(files).forEach(([k, f]) => {
        if (f) fd.append(k, f);
      });
      await adminSettingsApi.theme.update(fd);
      const res = await adminSettingsApi.theme.get();
      const d = res.data as Record<string, string>;
      setPreviews({
        theme_logo: d.theme_logo || "",
        theme_favicon_logo: d.theme_favicon_logo || "",
        theme_footer_logo: d.theme_footer_logo || "",
      });
      if (setting) {
        setSetting({
          ...setting,
          theme_logo: d.theme_logo || setting.theme_logo,
          theme_favicon_logo: d.theme_favicon_logo || setting.theme_favicon_logo,
          theme_footer_logo: d.theme_footer_logo || setting.theme_footer_logo,
        });
      }
      setFiles({});
      toast.success("Tema logoları güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <AdminCard title="Tema">
      <form onSubmit={handleSave} className="space-y-8 max-w-2xl">
        {LOGOS.map(({ key, label, hint }) => (
          <ImageFileField
            key={key}
            label={label}
            hint={hint}
            currentUrl={previews[key]}
            file={files[key] ?? null}
            onChange={(file) => {
              setFiles((prev) => {
                const next = { ...prev };
                if (file) next[key] = file;
                else delete next[key];
                return next;
              });
            }}
            previewClassName={key === "theme_favicon_logo" ? "aspect-square w-24" : undefined}
          />
        ))}
        <div className="flex items-center gap-3 pt-2 border-t border-border">
          <Button type="submit" disabled={saving || !Object.keys(files).length}>
            {saving ? "Yükleniyor..." : "Kaydet"}
          </Button>
          {Object.keys(files).length > 0 && (
            <Button type="button" variant="ghost" onClick={() => setFiles({})}>
              Seçimleri Temizle
            </Button>
          )}
        </div>
      </form>
    </AdminCard>
  );
}
