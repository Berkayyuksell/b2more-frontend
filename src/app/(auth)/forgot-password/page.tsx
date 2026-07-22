"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/lib/services";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [usePhone, setUsePhone] = useState(false);
  const [form, setForm] = useState({ email: "", phone: "", country_code: "+90" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: Record<string, string> = usePhone
        ? { phone: form.phone, country_code: form.country_code }
        : { email: form.email };

      await authApi.forgotPassword(payload);

      if (usePhone) {
        await authApi.otpPhone(payload);
      } else {
        await authApi.otpEmail(payload);
      }

      sessionStorage.setItem("reset-info", JSON.stringify(payload));
      toast.success("Doğrulama kodu gönderildi");
      router.push("/forgot-password/verify");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardContent className="p-8">
        <h1 className="text-2xl font-bold text-center mb-2">Şifremi Unuttum</h1>
        <p className="text-muted text-sm text-center mb-6">
          Doğrulama kodu almak için bilgilerinizi girin
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setUsePhone(!usePhone)}
              className="text-xs text-primary underline"
            >
              {usePhone ? "E-posta kullan" : "Telefon kullan"}
            </button>
          </div>

          {usePhone ? (
            <div>
              <Label className="mb-1.5 block">Telefon</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
          ) : (
            <div>
              <Label className="mb-1.5 block">E-posta</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Gönderiliyor..." : "Doğrulama Kodu Gönder"}
          </Button>

          <Link href="/login" className="block text-center text-sm text-primary hover:underline">
            Giriş sayfasına dön
          </Link>
        </form>
      </CardContent>
    </Card>
  );
}
