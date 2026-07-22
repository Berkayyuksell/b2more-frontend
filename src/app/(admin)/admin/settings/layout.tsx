import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { SettingsSidebar } from "@/components/admin/settings/settings-sidebar";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Ayarlar" }]} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3">
          <SettingsSidebar />
        </div>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
