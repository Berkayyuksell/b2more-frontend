"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface GatewayOption {
  option: string;
  value: string | number;
  type: number;
  activities?: string[];
}

interface Gateway {
  id: number;
  name: string;
  slug: string;
  options: GatewayOption[];
}

export function SettingsGatewayPage({ type }: { type: "sms" | "payment" }) {
  const [loading, setLoading] = useState(true);
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [formValues, setFormValues] = useState<Record<string, Record<string, unknown>>>({});
  const [saving, setSaving] = useState(false);

  const api = type === "sms" ? adminSettingsApi.smsGateway : adminSettingsApi.paymentGateway;
  const typeKey = type === "sms" ? "sms_type" : "payment_type";

  useEffect(() => {
    const params = type === "payment" ? { paginate: 0, excepts: "1|2" } : { paginate: 0 };
    api.list(params)
      .then((res) => {
        const list = (res.data || []) as unknown as Gateway[];
        setGateways(list);
        const values: Record<string, Record<string, unknown>> = {};
        list.forEach((gw) => {
          values[gw.slug] = { [typeKey]: gw.slug };
          gw.options?.forEach((opt) => {
            values[gw.slug][opt.option] = opt.value;
          });
        });
        setFormValues(values);
      })
      .finally(() => setLoading(false));
  }, [api, type, typeKey]);

  const handleSave = async (slug: string) => {
    setSaving(true);
    try {
      await api.update(formValues[slug] || {});
      toast.success("Entegrasyon kaydedildi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (gateways.length === 0) return <p className="text-muted text-center py-8">Entegrasyon bulunamadı</p>;

  const active = gateways[activeIndex];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {gateways.map((gw, i) => (
          <button
            key={gw.id}
            type="button"
            onClick={() => setActiveIndex(i)}
            className={cn(
              "px-4 h-10 rounded-lg text-sm font-medium border transition",
              activeIndex === i ? "bg-primary text-white border-primary" : "bg-white border-border hover:bg-surface"
            )}
          >
            {gw.name}
          </button>
        ))}
      </div>

      {active && (
        <AdminCard title={active.name}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {active.options?.map((opt) => (
              <div key={opt.option}>
                <Label className="mb-1 block text-sm capitalize">{opt.option.replace(/_/g, " ")}</Label>
                {opt.type === 10 && opt.activities ? (
                  <select
                    value={String(formValues[active.slug]?.[opt.option] ?? opt.value)}
                    onChange={(e) => setFormValues((v) => ({
                      ...v,
                      [active.slug]: { ...v[active.slug], [opt.option]: Number(e.target.value) },
                    }))}
                    className="w-full h-11 rounded-lg border border-border px-3 text-sm"
                  >
                    {opt.activities.map((act, idx) => (
                      <option key={act} value={idx}>{act}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={String(formValues[active.slug]?.[opt.option] ?? opt.value ?? "")}
                    onChange={(e) => setFormValues((v) => ({
                      ...v,
                      [active.slug]: { ...v[active.slug], [opt.option]: e.target.value },
                    }))}
                  />
                )}
              </div>
            ))}
          </div>
          <Button className="mt-6" disabled={saving} onClick={() => handleSave(active.slug)}>
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </AdminCard>
      )}
    </div>
  );
}
