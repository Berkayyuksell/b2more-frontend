"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const TABS = [
  { key: "mail", label: "E-posta" },
  { key: "sms", label: "SMS" },
  { key: "push_notification", label: "Push Bildirim" },
] as const;

const SWITCH_ON = 5;
const SWITCH_OFF = 10;

type AlertRow = Record<string, unknown> & { id: number; name: string };

export function SettingsNotificationAlertPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("mail");
  const [items, setItems] = useState<AlertRow[]>([]);
  const [form, setForm] = useState<Record<number, { enabled: boolean; message: string }>>({});

  useEffect(() => {
    adminSettingsApi.notificationAlert.get()
      .then((res) => {
        const list = (res.data || []) as AlertRow[];
        setItems(list);
        const initial: Record<number, { enabled: boolean; message: string }> = {};
        list.forEach((item) => {
          const enabledVal = item[tab] ?? item[`${tab}`];
          initial[item.id] = {
            enabled: Number(enabledVal) === SWITCH_ON,
            message: String(item[`${tab}_message`] ?? ""),
          };
        });
        setForm(initial);
      })
      .finally(() => setLoading(false));
  }, [tab]);

  const handleSave = async () => {
    setSaving(true);
    const payload: Record<string, unknown> = { type: tab };
    items.forEach((item) => {
      const state = form[item.id];
      if (!state) return;
      payload[`${tab}${item.id}`] = state.enabled ? SWITCH_ON : SWITCH_OFF;
      payload[String(item.id)] = state.message;
    });
    try {
      await adminSettingsApi.notificationAlert.update(payload);
      toast.success("Bildirim uyarıları kaydedildi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 h-10 rounded-lg text-sm font-medium border transition",
              tab === t.key ? "bg-primary text-white border-primary" : "bg-white border-border"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <AdminCard title={`${TABS.find((t) => t.key === tab)?.label} Bildirimleri`}>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {items.map((item) => (
            <div key={item.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <Label className="font-medium capitalize">{String(item.name)}</Label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form[item.id]?.enabled ?? false}
                    onChange={(e) => setForm((f) => ({
                      ...f,
                      [item.id]: { ...f[item.id], enabled: e.target.checked },
                    }))}
                  />
                  {form[item.id]?.enabled ? "Açık" : "Kapalı"}
                </label>
              </div>
              <textarea
                value={form[item.id]?.message ?? ""}
                onChange={(e) => setForm((f) => ({
                  ...f,
                  [item.id]: { ...f[item.id], message: e.target.value },
                }))}
                className="w-full h-16 rounded-lg border border-border px-3 py-2 text-sm resize-none"
              />
            </div>
          ))}
        </div>
        <Button className="mt-6" disabled={saving} onClick={handleSave}>
          {saving ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </AdminCard>
    </div>
  );
}
