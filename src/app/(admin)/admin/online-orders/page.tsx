"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Download, Filter, Search } from "lucide-react";
import { adminOnlineOrderApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ORDER_TYPE, ORDER_TYPE_POS, STATUS } from "@/lib/admin-enums";
import { ORDER_STATUS_LABELS, orderStatusClass } from "@/lib/order-enums";
import { getApiErrorMessage } from "@/lib/api";
import { toast } from "sonner";

type Order = Record<string, unknown> & {
  id: number;
  order_serial_no: string;
  order_type: number;
  total_amount_price: string;
  currency_code: string;
  order_datetime: string;
  status: number;
  user?: { name: string };
};

type CustomerOption = { id: number; name: string };

const DEFAULT_FILTERS = {
  excepts: ORDER_TYPE_POS,
  active: STATUS.ACTIVE,
  order_by: "desc",
  order_serial_no: "",
  user_id: "",
  status: "",
  from_date: "",
  to_date: "",
};

function orderTypeClass(type: number): string {
  return type === 5 ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800";
}

export default function OnlineOrdersPage() {
  const [customers, setCustomers] = useState<CustomerOption[]>([]);

  const {
    loading,
    error,
    items,
    page,
    setPage,
    lastPage,
    total,
    filters,
    setFilters,
    showFilters,
    setShowFilters,
    search,
    clearFilters,
    reload,
  } = useAdminList<Order>({
    fetchFn: adminOnlineOrderApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<Order>>,
    defaultParams: DEFAULT_FILTERS,
    sortKey: "order_by",
  });

  useEffect(() => {
    adminOnlineOrderApi
      .users()
      .then((res) => setCustomers((res.data || []) as CustomerOption[]))
      .catch(() => setCustomers([]));
  }, []);

  const handleExport = async () => {
    try {
      const res = await adminOnlineOrderApi.export(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "online-orders.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Online Siparişler" }]} />
      <AdminCard
        title="Online Siparişler"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
          </>
        }
      >
        {showFilters && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg"
          >
            <div>
              <Label className="mb-1 block text-xs">Sipariş No</Label>
              <Input
                value={String(filters.order_serial_no || "")}
                onChange={(e) => setFilters({ ...filters, order_serial_no: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Durum</Label>
              <select
                value={String(filters.status || "")}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
              >
                <option value="">Tümü</option>
                {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1 block text-xs">Müşteri</Label>
              <select
                value={String(filters.user_id || "")}
                onChange={(e) => setFilters({ ...filters, user_id: e.target.value })}
                className="w-full h-11 rounded-lg border border-border px-3 text-sm"
              >
                <option value="">Tümü</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1 block text-xs">Başlangıç Tarihi</Label>
              <Input
                type="date"
                value={String(filters.from_date || "").slice(0, 10)}
                onChange={(e) => setFilters({ ...filters, from_date: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Bitiş Tarihi</Label>
              <Input
                type="date"
                value={String(filters.to_date || "").slice(0, 10)}
                onChange={(e) => setFilters({ ...filters, to_date: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
              <Button type="submit" size="sm">
                <Search className="h-4 w-4 mr-1" /> Ara
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                Temizle
              </Button>
            </div>
          </form>
        )}

        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-danger mb-3">{error}</p>
            <Button variant="outline" size="sm" onClick={reload}>
              Tekrar Dene
            </Button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Sipariş No</th>
                    <th className="pb-3 font-medium">Tip</th>
                    <th className="pb-3 font-medium">Müşteri</th>
                    <th className="pb-3 font-medium">Tutar</th>
                    <th className="pb-3 font-medium">Para Birimi</th>
                    <th className="pb-3 font-medium">Tarih</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <tr key={o.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium">{o.order_serial_no}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${orderTypeClass(o.order_type)}`}
                        >
                          {ORDER_TYPE[o.order_type] || "-"}
                        </span>
                      </td>
                      <td className="py-3">{o.user?.name || "-"}</td>
                      <td className="py-3">{o.total_amount_price}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                            o.currency_code === "TRY"
                              ? "bg-green-100 text-green-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {o.currency_code}
                        </span>
                      </td>
                      <td className="py-3 text-muted">{o.order_datetime}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${orderStatusClass(o.status)}`}
                        >
                          {ORDER_STATUS_LABELS[o.status] || o.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link href={`/admin/online-orders/show/${o.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && (
                <p className="text-center text-muted py-8">Kayıt bulunamadı</p>
              )}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
