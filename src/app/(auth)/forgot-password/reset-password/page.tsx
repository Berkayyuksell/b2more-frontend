"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/lib/services";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ResetPasswordPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [loading, setLoading] = useState(false);
  const [resetInfo, setResetInfo] = useState<Record<string, string> | null>(null);
  const [form, setForm] = useState({ password: "", password_confirmation: "" });

  useEffect(() => {
    const info = sessionStorage.getItem("reset-info");
    const otp = sessionStorage.getItem("reset-otp");
    if (info && otp) setResetInfo({ ...JSON.parse(info), otp });
    else router.push("/forgot-password");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetInfo) return;
    setLoading(true);
    try {
      const res = await authApi.resetPassword({ ...resetInfo, ...form });
      login(res.token, res.user, {
        menu: res.menu,
        permission: res.permission,
        defaultPermission: res.defaultPermission,
      });
      sessionStorage.removeItem("reset-info");
      sessionStorage.removeItem("reset-otp");
      toast.success("Şifreniz güncellendi");
      router.push(res.defaultPermission?.url ? `/admin/${res.defaultPermission.url}` : "/home");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardContent className="p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Yeni Şifre</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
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
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Kaydediliyor..." : "Şifreyi Güncelle"}
          </Button>
          <Link href="/login" className="block text-center text-sm text-primary hover:underline">
            Giriş sayfasına dön
          </Link>
        </form>
      </CardContent>
    </Card>
  );
}
