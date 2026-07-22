"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/lib/services";
import { getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ForgotPasswordVerifyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [resetInfo, setResetInfo] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    const info = sessionStorage.getItem("reset-info");
    if (info) setResetInfo(JSON.parse(info));
    else router.push("/forgot-password");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetInfo) return;
    setLoading(true);
    try {
      const payload = { ...resetInfo, otp };
      if (resetInfo.phone) {
        await authApi.verifyPhone(payload);
      } else {
        await authApi.verifyEmail(payload);
      }
      sessionStorage.setItem("reset-otp", otp);
      toast.success("Doğrulama başarılı");
      router.push("/forgot-password/reset-password");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardContent className="p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Doğrulama Kodu</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="mb-1.5 block">OTP Kodu</Label>
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6 haneli kod"
              required
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Doğrulanıyor..." : "Doğrula"}
          </Button>
          <Link href="/forgot-password" className="block text-center text-sm text-primary hover:underline">
            Geri dön
          </Link>
        </form>
      </CardContent>
    </Card>
  );
}
