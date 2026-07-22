"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { ORDER_STATUS } from "@/lib/admin-enums";
import type { UserModuleKind } from "@/components/admin/user-form";

type UserShowApi = {
  show: (id: string) => Promise<{ data: Record<string, unknown> }>;
  changePassword: (id: string, data: Record<string, unknown>) => Promise<unknown>;
  changeImage: (id: string, formData: FormData) => Promise<{ data: Record<string, unknown> } | unknown>;
  orders: (id: string) => Promise<{ data: unknown }>;
  addresses: (id: string) => Promise<{ data: Record<string, unknown>[] }>;
};

const MODULE_META: Record<UserModuleKind, { title: string; routeBase: string }> = {
  employee: { title: "Çalışanlar", routeBase: "/admin/employees" },
  administrator: { title: "Yöneticiler", routeBase: "/admin/administrators" },
};

function normalizeList<T>(payload: T[] | { data?: T[] } | null | undefined): T[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || [];
}

export function UserShowPage({ kind, api }: { kind: UserModuleKind; api: UserShowApi }) {
  const meta = MODULE_META[kind];
  const params = useParams();
  const id = params.id as string;
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [addresses, setAddresses] = useState<Record<string, unknown>[]>([]);
  const [tab, setTab] = useState("profile");
  const [password, setPassword] = useState({ password: "", password_confirmation: "" });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.show(id),
      api.orders(id).catch(() => ({ data: [] })),
      api.addresses(id).catch(() => ({ data: [] })),
    ])
      .then(([u, o, a]) => {
        setUser(u.data);
        setOrders(normalizeList(o.data as Record<string, unknown>[]));
        setAddresses(a.data || []);
      })
      .finally(() => setLoading(false));
  }, [id, api]);

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.changePassword(id, password);
      toast.success("Şifre güncellendi");
      setPassword({ password: "", password_confirmation: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.changeImage(id, fd);
      if (res && typeof res === "object" && "data" in res) {
        setUser((res as { data: Record<string, unknown> }).data);
      }
      toast.success("Profil fotoğrafı güncellendi");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  if (loading || !user) return <PageLoader />;

  const tabs = [
    { id: "profile", label: "Profil" },
    { id: "security", label: "Güvenlik" },
    { id: "addresses", label: "Adresler" },
    { id: "orders", label: "Siparişler" },
  ];

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: meta.title, href: meta.routeBase },
        { label: String(user.name) },
      ]} />

      <div className="rounded-xl bg-white p-6 mb-6 shadow-sm border border-border">
        <div className="flex flex-wrap gap-4 items-start">
          <Image
            src={getImageUrl(String(user.image))}
            alt=""
            width={120}
            height={120}
            className="h-[120px] w-[120px] rounded-lg object-cover"
            unoptimized
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-semibold capitalize text-heading">{String(user.name)}</h1>
            {user.role != null && String(user.role) !== "" && (
              <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-medium uppercase bg-[#FFF5DE] text-[#E89806]">
                {String(user.role)}
              </span>
            )}
            <div className="mt-4">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/jpg" className="hidden" onChange={handleImage} />
              <Button type="button" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? "Yükleniyor..." : "Fotoğraf Yükle"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-4 border-b border-border overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <AdminCard title="Temel Bilgiler">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <Field label="E-posta" value={user.email} />
            <Field label="Telefon" value={user.phone ? `${user.country_code || ""}${user.phone}` : "-"} />
            <div><dt className="text-muted mb-1">Durum</dt><dd><StatusBadge status={user.status as number} /></dd></div>
            {user.role != null && <Field label="Rol" value={user.role} />}
          </dl>
          <div className="mt-6 pt-4 border-t border-border flex gap-2">
            <Link href={`${meta.routeBase}/edit/${id}`}><Button size="sm" variant="outline">Düzenle</Button></Link>
            <Link href={meta.routeBase}><Button size="sm" variant="outline">Listeye Dön</Button></Link>
          </div>
        </AdminCard>
      )}

      {tab === "security" && (
        <AdminCard title="Şifre Değiştir">
          <form onSubmit={handlePassword} className="max-w-md space-y-4">
            <div>
              <Label className="mb-1.5 block">Yeni Şifre</Label>
              <Input type="password" value={password.password} onChange={(e) => setPassword({ ...password, password: e.target.value })} required />
            </div>
            <div>
              <Label className="mb-1.5 block">Şifre Onayı</Label>
              <Input type="password" value={password.password_confirmation} onChange={(e) => setPassword({ ...password, password_confirmation: e.target.value })} required />
            </div>
            <Button type="submit">Şifreyi Güncelle</Button>
          </form>
        </AdminCard>
      )}

      {tab === "addresses" && (
        <AdminCard title="Adresler">
          {addresses.length === 0 ? (
            <p className="text-muted text-sm">Adres bulunamadı</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((a) => (
                <div key={String(a.id)} className="border border-border rounded-lg p-4 text-sm">
                  <p className="font-semibold">{String(a.full_name || "-")}</p>
                  <p className="text-muted mt-1">{String(a.address || "")}</p>
                  <p className="text-muted">{String(a.city || "")}, {String(a.state || "")}, {String(a.country || "")}</p>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      )}

      {tab === "orders" && (
        <AdminCard title="Siparişler">
          {orders.length === 0 ? (
            <p className="text-muted text-sm">Sipariş bulunamadı</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-2 font-medium">Sipariş No</th>
                    <th className="pb-2 font-medium">Tarih</th>
                    <th className="pb-2 font-medium">Durum</th>
                    <th className="pb-2 font-medium">Tutar</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={String(o.id)} className="border-b border-border/50">
                      <td className="py-2">{String(o.order_serial_no || o.id)}</td>
                      <td className="py-2">{String(o.order_datetime || o.order_date || "-")}</td>
                      <td className="py-2">{ORDER_STATUS[Number(o.order_status ?? o.status)] || "-"}</td>
                      <td className="py-2">{String(o.total_amount_price || o.total_currency_price || "-")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-muted mb-1">{label}</dt>
      <dd className="font-medium">{value != null && value !== "" ? String(value) : "-"}</dd>
    </div>
  );
}
