"use client";

import { AdminCard } from "@/components/admin/admin-table";

export default function SettingsPlaceholderPage() {
  return (
    <AdminCard title="Ayar Modülü">
      <p className="text-sm text-muted">
        Bu ayar alt modülü Vue uygulamasından taşınma sürecindedir.
        Şirket, Site ve Tema ayarları aktiftir.
      </p>
    </AdminCard>
  );
}
