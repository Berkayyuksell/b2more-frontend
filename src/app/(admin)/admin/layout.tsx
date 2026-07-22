import { AdminNavbar, AdminSidebar } from "@/components/admin/admin-sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f7fc]">
      <AdminNavbar />
      <AdminSidebar />
      <main className="pt-16 lg:pl-[260px] min-h-screen">
        <div className="p-4 lg:p-5">{children}</div>
      </main>
    </div>
  );
}
