"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminLanguageApi, type LanguageFileItem } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api";
import { DISPLAY_MODE } from "@/lib/admin-enums";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getImageUrl } from "@/lib/utils";
import {
  buildFormPostFromFileText,
  LanguageFileFields,
} from "@/components/admin/settings/language-file-fields";

type LanguageDetail = {
  id: number;
  name: string;
  code: string;
  status: number;
  display_mode: number;
  image?: string;
};

export function LanguageShowPage({ languageId }: { languageId: number }) {
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<LanguageDetail | null>(null);
  const [files, setFiles] = useState<LanguageFileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState("");
  const [fileText, setFileText] = useState<unknown>(null);
  const [formPost, setFormPost] = useState<Record<string, string>>({});
  const [editFileInfo, setEditFileInfo] = useState<LanguageFileItem | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [savingFile, setSavingFile] = useState(false);

  useEffect(() => {
    adminLanguageApi.show(languageId)
      .then(async (res) => {
        const data = res.data as LanguageDetail;
        setLanguage(data);
        const listRes = await adminLanguageApi.fileList(String(data.code));
        setFiles(listRes.data || []);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [languageId]);

  const handleLoadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = files.find((f) => f.name === selectedFile);
    if (!file) return;

    setLoadingFile(true);
    setEditFileInfo(file);
    try {
      const res = await adminLanguageApi.fileText({ name: file.name, path: file.path });
      const payload = (res as { data?: unknown })?.data ?? res;
      setFileText(payload);
      setFormPost(buildFormPostFromFileText(payload));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      setFileText(null);
      setFormPost({});
    } finally {
      setLoadingFile(false);
    }
  };

  const handleSaveFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFileInfo) return;

    setSavingFile(true);
    try {
      await adminLanguageApi.fileTextStore({
        ...formPost,
        x_language_file_name: editFileInfo.name,
        x_language_file_path: editFileInfo.path,
      });
      toast.success("Dosya güncellendi");
      setFileText(null);
      setFormPost({});
      setEditFileInfo(null);
      setSelectedFile("");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingFile(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!language) return <p className="text-muted">Dil bulunamadı.</p>;

  const displayModeLabel =
    Number(language.display_mode) === DISPLAY_MODE.RTL ? "RTL" : "LTR";

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: "Diller", href: "/admin/settings/languages" },
          { label: language.name },
        ]}
      />

      <AdminCard title="Dil">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <Image
              src={getImageUrl(language.image)}
              alt={language.name}
              width={200}
              height={200}
              className="rounded-lg border border-border max-w-[200px] h-auto object-contain"
              unoptimized
            />
          </div>
          <div>
            <h3 className="text-lg font-medium capitalize mb-2">{language.name}</h3>
            <p className="text-muted mb-2 uppercase">{language.code}</p>
            <p className="text-muted mb-3">{displayModeLabel}</p>
            <StatusBadge status={Number(language.status)} />
          </div>
        </div>
      </AdminCard>

      <div className="mt-6">
        <AdminCard title="Dosyalar">
          <form onSubmit={handleLoadFile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <div className="sm:col-span-2">
              <Label className="mb-1 block text-sm">Dosya</Label>
              <select
                value={selectedFile}
                onChange={(e) => setSelectedFile(e.target.value)}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
                required
              >
                <option value="">Seçin</option>
                {files.map((file) => (
                  <option key={file.path} value={file.name}>{file.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Button type="submit" disabled={loadingFile || !selectedFile}>
                {loadingFile ? "Yükleniyor..." : "Dosya İçeriğini Al"}
              </Button>
            </div>
          </form>
        </AdminCard>
      </div>

      {fileText != null && editFileInfo && (
        <div className="mt-6">
          <AdminCard title={editFileInfo.name}>
            <div className="mb-4 rounded-lg bg-surface p-4 text-sm text-muted space-y-1">
              <p>* Süslü parantez içindeki metinleri değiştirmeyin. Örnek: {"{name}"}</p>
              <p>* Tüm dil dosyaları güncellendikten sonra sunucuda derleme komutlarını çalıştırın.</p>
              <p className="font-semibold text-heading">npm install (bir kez)</p>
              <p className="font-semibold text-heading">npm run prod</p>
            </div>

            <form onSubmit={handleSaveFile}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LanguageFileFields
                  text={fileText}
                  formPost={formPost}
                  onChange={(key, value) => setFormPost((prev) => ({ ...prev, [key]: value }))}
                />
              </div>
              <div className="mt-6">
                <Button type="submit" disabled={savingFile}>
                  {savingFile ? "Kaydediliyor..." : "Kaydet"}
                </Button>
              </div>
            </form>
          </AdminCard>
        </div>
      )}

      <div className="mt-6">
        <Link href="/admin/settings/languages">
          <Button variant="outline">Listeye Dön</Button>
        </Link>
      </div>
    </div>
  );
}
