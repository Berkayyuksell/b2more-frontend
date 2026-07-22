"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { adminCustomerApi } from "@/lib/admin-api";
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

export default function CustomerShowPage() {
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<Record<string, unknown> | null>(null);
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [addresses, setAddresses] = useState<Record<string, unknown>[]>([]);
  const [tab, setTab] = useState("profile");
  const [password, setPassword] = useState({ password: "", password_confirmation: "" });

  useEffect(() => {
    Promise.all([
      adminCustomerApi.show(id),
      adminCustomerApi.orders(id).catch(() => ({ data: [] })),
      adminCustomerApi.addresses(id).catch(() => ({ data: [] })),
    ]).then(([c, o, a]) => {
      setCustomer(c.data);
      setOrders(o.data || []);
      setAddresses(a.data || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminCustomerApi.changePassword(id, password);
      toast.success("Şifre güncellendi");
      setPassword({ password: "", password_confirmation: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading || !customer) return <PageLoader />;

  const tabs = [
    { id: "profile", label: "Profil" },
    { id: "security", label: "Güvenlik" },
    { id: "addresses", label: "Adresler" },
    { id: "orders", label: "Siparişler" },
  ];

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Müşteriler", href: "/admin/customers" },
        { label: String(customer.name) },
      ]} />

      <div className="flex gap-2 mb-4 border-b border-border">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t.id ? "border-primary text-primary" : "border-transparent text-muted"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <AdminCard title="Profil">
          <div className="flex gap-6 mb-6">
            <Image src={getImageUrl(String(customer.image))} alt="" width={80} height={80} className="rounded-lg object-cover h-20 w-20" unoptimized />
            <dl className="grid grid-cols-2 gap-3 text-sm flex-1">
              <Field label="E-posta" value={customer.email} />
              <Field label="Telefon" value={`${customer.country_code}${customer.phone}`} />
              <Field label="Müşteri Kodu" value={customer.customer_code} />
              <Field label="Alt Kod" value={customer.sub_customer_code} />
              <Field
                label="Fiyat Listesi"
                value={(customer.price_list as { name?: string } | undefined)?.name || "-"}
              />
              <div><dt className="text-muted">Durum</dt><dd><StatusBadge status={customer.status as number} /></dd></div>
              <Field label="Limit (₺)" value={customer.customer_limit_money} />
              <Field label="Limit (Adet)" value={customer.customer_limit_piece} />
            </dl>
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
                  <p className="font-semibold">{String(a.full_name)}</p>
                  <p className="text-muted mt-1">{String(a.address)}</p>
                  <p className="text-muted">{String(a.city)}, {String(a.state)}, {String(a.country)}</p>
                  <p className="text-muted">{String(a.phone)}</p>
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
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={String(o.id)} className="flex justify-between items-center border border-border rounded-lg p-4">
                  <div>
                    <p className="font-semibold text-sm">#{String(o.order_serial_no)}</p>
                    <p className="text-xs text-muted">{String(o.order_datetime)}</p>
                    <p className="text-xs">{String(ORDER_STATUS[o.status as number] || o.status_name || "-")}</p>
                  </div>
                  <p className="font-bold text-sm">{String(o.total_currency_price)}</p>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      )}

      <Link href="/admin/customers" className="inline-block mt-4">
        <Button variant="outline">Listeye Dön</Button>
      </Link>
    </div>
  );
}

function Field({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-muted mb-0.5">{label}</dt>
      <dd className="font-medium">{value != null && value !== "" ? String(value) : "-"}</dd>
    </div>
  );
}
