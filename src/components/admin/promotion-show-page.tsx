"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { adminPromotionApi, adminProductApi } from "@/lib/admin-api";
import { PROMOTION_TYPE, STATUS } from "@/lib/admin-enums";
import { getApiErrorMessage } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PromotionProductsPanel } from "@/components/admin/promotion-products-panel";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Tab = "info" | "images" | "products";

interface LangState {
  savedUrl: string | null;
  previewUrl: string | null;
  file: File | null;
  hasNew: boolean;
}

export function PromotionShowPage({ id }: { id: string }) {
  const [tab, setTab] = useState<Tab>("info");
  const [loading, setLoading] = useState(true);
  const [promotion, setPromotion] = useState<Record<string, unknown> | null>(null);
  const [languages, setLanguages] = useState<{ id: number; code: string }[]>([]);
  const [activeLangTab, setActiveLangTab] = useState<number | "main">("main");
  const [mainImage, setMainImage] = useState({ defaultUrl: "", previewUrl: "", file: null as File | null, hasNew: false });
  const [langStates, setLangStates] = useState<Record<number, LangState>>({});
  const [savingImage, setSavingImage] = useState(false);

  const loadPromotion = useCallback(() => {
    setLoading(true);
    adminPromotionApi.show(id)
      .then((res) => {
        const data = res.data as Record<string, unknown>;
        setPromotion(data);
        setMainImage({
          defaultUrl: data.cover ? getImageUrl(String(data.cover)) : "",
          previewUrl: "",
          file: null,
          hasNew: false,
        });
        return adminProductApi.languages().then((langRes) => {
          const allLangs = (langRes.data || []) as { id: number; code: string }[];
          const filtered = allLangs.filter((l) => l.code.toLowerCase() !== "tr");
          setLanguages(filtered);
          const langImages = (data.lang_images || []) as { language_id: number; cover: string }[];
          const states: Record<number, LangState> = {};
          filtered.forEach((lang) => {
            const existing = langImages.find((i) => i.language_id === lang.id);
            states[lang.id] = {
              savedUrl: existing?.cover ? getImageUrl(existing.cover) : null,
              previewUrl: null,
              file: null,
              hasNew: false,
            };
          });
          setLangStates(states);
        });
      })
      .catch(() => toast.error("Kampanya yüklenemedi"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { loadPromotion(); }, [loadPromotion]);

  const saveMainImage = async () => {
    if (!mainImage.file) return;
    setSavingImage(true);
    const fd = new FormData();
    fd.append("image", mainImage.file);
    try {
      const res = await adminPromotionApi.changeImage(id, fd);
      const cover = (res as { data?: { cover?: string } }).data?.cover;
      toast.success("Görsel güncellendi");
      setMainImage({
        defaultUrl: cover ? getImageUrl(cover) : mainImage.previewUrl,
        previewUrl: "",
        file: null,
        hasNew: false,
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingImage(false);
    }
  };

  const saveLangImage = async (langId: number) => {
    const state = langStates[langId];
    if (!state?.file) return;
    setSavingImage(true);
    const fd = new FormData();
    fd.append("language_id", String(langId));
    fd.append("image", state.file);
    try {
      const res = await adminPromotionApi.changeLangImage(id, fd);
      const langImages = (res as { data?: { lang_images?: { language_id: number; cover: string }[] } }).data?.lang_images || [];
      const updated = langImages.find((i) => i.language_id === langId);
      setLangStates((prev) => ({
        ...prev,
        [langId]: {
          savedUrl: updated?.cover ? getImageUrl(updated.cover) : state.previewUrl,
          previewUrl: null,
          file: null,
          hasNew: false,
        },
      }));
      toast.success("Dil görseli güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingImage(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!promotion) return <p className="text-center text-muted py-8">Kampanya bulunamadı</p>;

  const tabs: { key: Tab; label: string }[] = [
    { key: "info", label: "Bilgi" },
    { key: "images", label: "Görseller" },
    { key: "products", label: "Ürünler" },
  ];

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Kampanyalar", href: "/admin/promotions" },
        { label: String(promotion.name || "Detay") },
      ]} />

      <div className="flex flex-wrap gap-2 mb-5">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 h-10 rounded-lg text-sm font-medium transition",
              tab === t.key ? "bg-primary text-white" : "bg-white border border-border hover:bg-surface"
            )}
          >
            {t.label}
          </button>
        ))}
        <PermissionGate permission="promotions_edit">
          <Link href={`/admin/promotions/edit/${id}`} className="ml-auto">
            <Button variant="outline" size="sm"><Pencil className="h-4 w-4 mr-1" /> Düzenle</Button>
          </Link>
        </PermissionGate>
      </div>

      {tab === "info" && (
        <AdminCard title="Bilgi">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Ad" value={String(promotion.name || "-")} />
            <InfoRow label="Slug" value={String(promotion.slug || "-")} />
            <InfoRow label="Tip" value={PROMOTION_TYPE[Number(promotion.type)] ?? String(promotion.type)} />
            <div>
              <p className="text-xs text-muted mb-1">Durum</p>
              <StatusBadge status={Number(promotion.status ?? STATUS.ACTIVE)} />
            </div>
            <InfoRow label="Sıra" value={String(promotion.order ?? "-")} />
          </div>
        </AdminCard>
      )}

      {tab === "images" && (
        <AdminCard title="Görseller">
          {languages.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                type="button"
                onClick={() => setActiveLangTab("main")}
                className={cn(
                  "px-4 py-2 text-sm rounded-lg border",
                  activeLangTab === "main" ? "bg-primary text-white border-primary" : "border-border"
                )}
              >
                Ana
              </button>
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setActiveLangTab(lang.id)}
                  className={cn(
                    "px-4 py-2 text-sm rounded-lg border",
                    activeLangTab === lang.id ? "bg-primary text-white border-primary" : "border-border"
                  )}
                >
                  {lang.code.toUpperCase()}
                  {langStates[lang.id]?.savedUrl && (
                    <span className="ml-1 inline-block w-2 h-2 rounded-full bg-green-400" />
                  )}
                </button>
              ))}
            </div>
          )}

          {activeLangTab === "main" ? (
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="relative w-full h-48 rounded-lg overflow-hidden border border-border">
                <Image
                  src={mainImage.previewUrl || mainImage.defaultUrl || "/placeholder-product.svg"}
                  alt=""
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm text-muted mb-1">Küçük: 360x224px</p>
                <p className="text-sm text-muted mb-4">Büyük: 1126x400px</p>
                <Label className="mb-2 block text-sm">Yeni görsel yükle</Label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setMainImage({
                      ...mainImage,
                      file,
                      previewUrl: URL.createObjectURL(file),
                      hasNew: true,
                    });
                  }}
                  className="block w-full text-sm mb-3"
                />
                {mainImage.hasNew && (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={savingImage} onClick={saveMainImage}>Kaydet</Button>
                    <Button size="sm" variant="outline" onClick={() => setMainImage({ ...mainImage, file: null, previewUrl: "", hasNew: false })}>Sıfırla</Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            languages.filter((l) => l.id === activeLangTab).map((lang) => {
              const state = langStates[lang.id];
              const displayUrl = state?.previewUrl || state?.savedUrl || mainImage.defaultUrl;
              return (
                <div key={lang.id} className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <div className="relative w-full h-48 rounded-lg overflow-hidden border border-border">
                      <Image src={displayUrl || "/placeholder-product.svg"} alt="" fill className="object-cover" />
                    </div>
                    {!state?.savedUrl && !state?.previewUrl && (
                      <p className="mt-2 text-xs text-muted italic">Ana görsel kullanılıyor</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-4">Küçük: 360x224px</p>
                    <Label className="mb-2 block text-sm">{lang.code.toUpperCase()} görseli</Label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setLangStates((prev) => ({
                          ...prev,
                          [lang.id]: {
                            ...prev[lang.id],
                            file,
                            previewUrl: URL.createObjectURL(file),
                            hasNew: true,
                          },
                        }));
                      }}
                      className="block w-full text-sm mb-3"
                    />
                    {state?.hasNew && (
                      <div className="flex gap-2">
                        <Button size="sm" disabled={savingImage} onClick={() => saveLangImage(lang.id)}>Kaydet</Button>
                        <Button size="sm" variant="outline" onClick={() => setLangStates((prev) => ({
                          ...prev,
                          [lang.id]: { ...prev[lang.id], file: null, previewUrl: null, hasNew: false },
                        }))}>Sıfırla</Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </AdminCard>
      )}

      {tab === "products" && <PromotionProductsPanel promotionId={id} />}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
