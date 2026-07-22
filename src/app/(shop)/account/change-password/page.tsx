"use client";

import { useState } from "react";
import { toast } from "sonner";
import { profileApi } from "@/lib/services";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiErrorMessage } from "@/lib/api";

export default function ChangePasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    old_password: "",
    password: "",
    password_confirmation: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await profileApi.changePassword(form);
      toast.success("Şifre güncellendi");
      setForm({ old_password: "", password: "", password_confirmation: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1 max-w-lg">
          <h1 className="text-xl font-bold mb-6">Şifre Değiştir</h1>
          <Card>
            <CardHeader>
              <CardTitle>Yeni Şifre Belirle</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="mb-1.5 block">Mevcut Şifre</Label>
                  <Input
                    type="password"
                    value={form.old_password}
                    onChange={(e) => setForm({ ...form, old_password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block">Yeni Şifre</Label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block">Şifre Onayı</Label>
                  <Input
                    type="password"
                    value={form.password_confirmation}
                    onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Kaydediliyor..." : "Şifreyi Güncelle"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
