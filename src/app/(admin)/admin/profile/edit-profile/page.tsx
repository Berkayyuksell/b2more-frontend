"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageLoader } from "@/components/ui/spinner";
import { profileApi } from "@/lib/services";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api";

export default function EditProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", country_code: "" });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        country_code: user.country_code || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await profileApi.update(form);
      setUser(res.data);
      toast.success("Profil güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <PageLoader />;

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Profil Düzenle" }]} />
      <AdminCard title="Profil Düzenle">
        <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
          <div>
            <Label className="mb-1 block">Ad</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">E-posta</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="mb-1 block">Ülke Kodu</Label>
              <Input value={form.country_code} onChange={(e) => setForm({ ...form, country_code: e.target.value })} />
            </div>
            <div className="col-span-2">
              <Label className="mb-1 block">Telefon</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <Button type="submit" disabled={loading}>{loading ? "Kaydediliyor..." : "Kaydet"}</Button>
        </form>
      </AdminCard>
    </div>
  );
}
