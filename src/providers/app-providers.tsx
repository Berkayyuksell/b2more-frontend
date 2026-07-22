"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toaster } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { setUnauthorizedHandler } from "@/lib/api";
import { contentApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { LanguageInitializer } from "@/components/language-initializer";
import { useLanguageStore } from "@/store/language-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const languageReady = useLanguageStore((s) => s.languageReady);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      router.push("/login");
    });

    contentApi.setting().then((res) => {
      if (res.data) setSetting(res.data);
    }).catch(() => {});
  }, [logout, router, setSetting]);

  return (
    <>
      <LanguageInitializer />
      {languageReady ? children : null}
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}
