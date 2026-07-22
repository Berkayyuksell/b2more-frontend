"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi, contentApi } from "@/lib/services";
import { normalizeCountryCodes } from "@/components/admin/forms/country-code-select";
import { useAuthStore } from "@/store/auth-store";
import { getApiErrorMessage, API_URL } from "@/lib/api";
import { getPostLoginRedirect } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CountryCode } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [loading, setLoading] = useState(false);
  const [usePhone, setUsePhone] = useState(false);
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);
  const [selectedCode, setSelectedCode] = useState<CountryCode | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", phone: "", password: "" });

  useEffect(() => {
    contentApi.countryCodes().then((res) => {
      setCountryCodes(normalizeCountryCodes((res.data || []) as unknown as Record<string, unknown>[]));
    });
    contentApi.setting().then((res) => {
      const code = res.data?.company_country_code;
      if (code) {
        contentApi.countryCode(code).then((r) => setSelectedCode(r.data)).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload: Record<string, string> = usePhone
        ? {
            country_code: selectedCode?.calling_code || "+90",
            phone: form.phone,
            password: form.password,
          }
        : { email: form.email, password: form.password };

      const res = await authApi.login(payload);
      login(res.token, res.user, {
        menu: res.menu,
        permission: res.permission,
        defaultPermission: res.defaultPermission,
      });
      toast.success(res.message || "Giriş başarılı");
      router.push(getPostLoginRedirect(res.user, res.defaultPermission));
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl flex overflow-hidden bg-white shadow-lg">
      {/* Vue ile aynı: solda auth.jpg */}
      <Image
        src={`${API_URL}/images/required/auth.jpg`}
        alt="Giriş"
        width={384}
        height={520}
        className="hidden sm:block sm:max-w-xs md:max-w-sm flex-shrink-0 object-cover"
        unoptimized
        priority
      />

      <form className="w-full p-6 sm:p-8" onSubmit={handleSubmit}>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-primary mb-2 capitalize">Giriş Yap</h1>
          <p className="text-sm font-medium text-muted">Alışverişe devam etmek için giriş yapın</p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-danger/10 border border-danger/20 px-4 py-3 text-sm text-danger relative">
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              className="absolute top-2 right-3 text-danger/60 hover:text-danger"
            >
              ×
            </button>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label>{usePhone ? "Telefon" : "E-posta"}</Label>
              <button
                type="button"
                onClick={() => setUsePhone(!usePhone)}
                className="text-xs text-primary underline capitalize"
              >
                {usePhone ? "E-posta kullan" : "Telefon kullan"}
              </button>
            </div>
            {usePhone ? (
              <div className="flex items-center gap-1.5 h-12 rounded-lg border border-border px-3 hover:border-primary/30 focus-within:border-primary/30 transition-colors">
                <select
                  value={selectedCode?.calling_code || ""}
                  onChange={(e) => {
                    const code = countryCodes.find((c) => c.calling_code === e.target.value);
                    if (code) setSelectedCode(code);
                  }}
                  className="text-xs bg-transparent border-none outline-none w-20 shrink-0"
                >
                  {countryCodes.map((c) => (
                    <option key={String(c.id)} value={c.calling_code}>
                      {c.flag_emoji} {c.calling_code}
                    </option>
                  ))}
                </select>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Telefon numarası"
                  className="border-0 h-full px-0 focus-visible:ring-0 shadow-none"
                  required
                />
              </div>
            ) : (
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="ornek@email.com"
                required
              />
            )}
          </div>

          <div>
            <Label className="mb-1.5 block capitalize">Şifre</Label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm cursor-pointer capitalize">
              <input type="checkbox" className="rounded" />
              Beni hatırla
            </label>
            <Link href="/forgot-password" className="text-sm text-primary hover:underline capitalize">
              Şifremi unuttum
            </Link>
          </div>

          <Button type="submit" disabled={loading} className="w-full rounded-full h-12 capitalize">
            {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
          </Button>
        </div>
      </form>
    </div>
  );
}
