"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { profileApi } from "@/lib/services";
import { useAuthStore } from "@/store/auth-store";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/spinner";
import { getApiErrorMessage } from "@/lib/api";

export default function AccountInfoPage() {
  const setUser = useAuthStore((s) => s.setUser);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", country_code: "" });

  useEffect(() => {
    profileApi
      .get()
      .then((res) => {
        const u = res.data;
        setForm({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
          country_code: u.country_code || "",
        });
        setUser(u);
      })
      .finally(() => setLoading(false));
  }, [setUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await profileApi.update(form);
      setUser(res.data);
      toast.success("Profil güncellendi");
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
          <h1 className="text-xl font-bold mb-6">Hesap Bilgileri</h1>
          <Card>
            <CardHeader>
              <CardTitle>Profil Düzenle</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="mb-1.5 block">Ad Soyad</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block">E-posta</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block">Telefon</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Kaydediliyor..." : "Kaydet"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
