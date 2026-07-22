"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { accountApi } from "@/lib/services";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/spinner";
import { getApiErrorMessage } from "@/lib/api";
import type { ReturnReason } from "@/types";

export default function ReturnRequestPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = Number(params.id);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reasons, setReasons] = useState<ReturnReason[]>([]);
  const [form, setForm] = useState({ return_reason_id: "", note: "" });

  useEffect(() => {
    accountApi
      .returnReasons()
      .then((res) => setReasons(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await accountApi.requestReturn(orderId, form);
      toast.success("İade talebi oluşturuldu");
      router.push("/account/return-orders");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1 max-w-lg">
          <h1 className="text-xl font-bold mb-6">İade Talebi</h1>
          <Card>
            <CardHeader>
              <CardTitle>İade Formu</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="mb-1.5 block">İade Nedeni</Label>
                  <select
                    value={form.return_reason_id}
                    onChange={(e) => setForm({ ...form, return_reason_id: e.target.value })}
                    className="w-full h-11 rounded-lg border border-border px-3 text-sm"
                    required
                  >
                    <option value="">Seçin</option>
                    {reasons.map((r) => (
                      <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="mb-1.5 block">Not</Label>
                  <Input
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder="İade sebebinizi açıklayın"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Gönderiliyor..." : "İade Talebi Oluştur"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
