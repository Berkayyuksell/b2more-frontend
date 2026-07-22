"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileApi } from "@/lib/services";
import { getApiErrorMessage } from "@/lib/api";

export default function ChangePasswordPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.new_password !== form.confirm_password) {
      toast.error("Yeni şifreler eşleşmiyor");
      return;
    }
    setLoading(true);
    try {
      await profileApi.changePassword(form);
      toast.success("Şifre güncellendi");
      setForm({ old_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Şifre Değiştir" }]} />
      <AdminCard title="Şifre Değiştir">
        <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
          <div>
            <Label className="mb-1 block">Mevcut Şifre</Label>
            <Input type="password" value={form.old_password} onChange={(e) => setForm({ ...form, old_password: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">Yeni Şifre</Label>
            <Input type="password" value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">Yeni Şifre (Tekrar)</Label>
            <Input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} required />
          </div>
          <Button type="submit" disabled={loading}>{loading ? "Kaydediliyor..." : "Şifreyi Güncelle"}</Button>
        </form>
      </AdminCard>
    </div>
  );
}
