"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { adminProductApi } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  onImport: (formData: FormData) => Promise<void>;
  onDownloadSample: () => Promise<void>;
}

export function SettingsCsvImportModal({ open, title, onClose, onImport, onDownloadSample }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [languages, setLanguages] = useState<{ id: number; code: string }[]>([]);
  const [languageId, setLanguageId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    adminProductApi
      .languages()
      .then((res) => {
        const langs = (res.data || []).map((l) => ({ id: Number(l.id), code: String(l.code || "") }));
        setLanguages(langs);
        if (langs.length > 0) setLanguageId(langs[0].id);
      })
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file || languageId == null) {
      toast.error("Dosya ve dil seçimi zorunludur");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("language_id", String(languageId));
      await onImport(fd);
      toast.success("İçe aktarma tamamlandı");
      onClose();
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold mb-4">{title} — İçe Aktar</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="mb-2 block text-sm">Dil *</Label>
            <div className="flex flex-wrap gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguageId(lang.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                    languageId === lang.id ? "bg-primary text-white border-primary" : "border-border"
                  }`}
                >
                  {lang.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label className="mb-1 block text-sm">CSV Dosyası *</Label>
            <input ref={fileRef} type="file" accept=".csv" className="w-full text-sm" />
          </div>
          <div className="rounded-lg bg-surface p-3 text-xs text-muted space-y-1">
            <p><strong>CSV formatı:</strong> <code>id,name</code></p>
            <p>• Dolu <code>id</code> satırları güncellenir</p>
            <p>• Boş <code>id</code> yalnızca TR dilinde yeni kayıt oluşturur</p>
            <button type="button" className="text-primary underline" onClick={() => onDownloadSample().catch(() => toast.error("Örnek dosya indirilemedi"))}>
              Örnek dosya indir
            </button>
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={saving}>{saving ? "Yükleniyor..." : "İçe Aktar"}</Button>
            <Button type="button" variant="outline" onClick={onClose}>İptal</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
