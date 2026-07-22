"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Trash2, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminPosOrderApi, adminOnlineOrderApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import { ORDER_TYPE_POS, POS_ORDER_STATUS, PAYMENT_STATUS } from "@/lib/admin-enums";
import { getNestedValue, formatCellValue } from "@/lib/admin-utils";

type Row = Record<string, unknown> & { id: number };

export default function PosOrdersPage() {
  const [customers, setCustomers] = useState<{ id: number; name: string }[]>([]);

  const {
    loading, error, items, page, setPage, lastPage, total,
    filters, setFilters, showFilters, setShowFilters, search, clearFilters, reload,
  } = useAdminList<Row>({
    fetchFn: adminPosOrderApi.list as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Row>>,
    defaultParams: {
      order_type: ORDER_TYPE_POS,
      excepts: "5|10",
      order_by: "desc",
    },
  });

  useEffect(() => {
    adminOnlineOrderApi.users().then((res) => {
      setCustomers((res.data || []) as { id: number; name: string }[]);
    });
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Bu siparişi silmek istediğinize emin misiniz?")) return;
    try {
      await adminPosOrderApi.delete!(id);
      toast.success("Sipariş silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminPosOrderApi.export!(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "pos-orders.xlsx";
      a.click();
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "POS Siparişleri" }]} />
      <AdminCard
        title="POS Siparişleri"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <Link href="/admin/pos">
              <Button size="sm">POS Ekranı</Button>
            </Link>
          </>
        }
      >
        {showFilters && (
          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg">
            <div>
              <Label className="mb-1 block text-xs">Sipariş No</Label>
              <Input value={String(filters.order_serial_no || "")} onChange={(e) => setFilters({ ...filters, order_serial_no: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Durum</Label>
              <select value={String(filters.status || "")} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                <option value="">Tümü</option>
                <option value="5">Onaylandı</option>
                <option value="10">Teslim Edildi</option>
              </select>
            </div>
            <div>
              <Label className="mb-1 block text-xs">Müşteri</Label>
              <select value={String(filters.user_id || "")} onChange={(e) => setFilters({ ...filters, user_id: e.target.value })} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
                <option value="">Tümü</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" size="sm"><Search className="h-4 w-4 mr-1" /> Ara</Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>Temizle</Button>
            </div>
          </form>
        )}

        {loading ? <PageLoader /> : error ? (
          <div className="text-center py-8">
            <p className="text-danger mb-3">{error}</p>
            <Button variant="outline" size="sm" onClick={reload}>Tekrar Dene</Button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="pb-3 font-medium">Sipariş No</th>
                    <th className="pb-3 font-medium">Müşteri</th>
                    <th className="pb-3 font-medium">Tutar</th>
                    <th className="pb-3 font-medium">Tarih</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Ödeme</th>
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-surface/50">
                      <td className="py-3 font-medium">{formatCellValue(row.order_serial_no)}</td>
                      <td className="py-3">{formatCellValue(getNestedValue(row, "user.name"))}</td>
                      <td className="py-3">{formatCellValue(row.total_amount_price)}</td>
                      <td className="py-3">{formatCellValue(row.order_datetime)}</td>
                      <td className="py-3">{formatCellValue(POS_ORDER_STATUS[Number(row.status)] ?? row.status)}</td>
                      <td className="py-3">{formatCellValue(PAYMENT_STATUS[Number(row.payment_status)] ?? row.payment_status)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <PermissionGate permission="pos-orders">
                            <Link href={`/admin/pos-orders/show/${row.id}`}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && <p className="text-center text-muted py-8">Kayıt bulunamadı</p>}
            </div>
            <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
          </>
        )}
      </AdminCard>
    </div>
  );
}
