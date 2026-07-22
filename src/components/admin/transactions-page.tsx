"use client";

import { useEffect, useState } from "react";
import { Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { adminSettingsApi, adminTransactionApi, downloadBlob } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/admin/forms/form-fields";
import { getApiErrorMessage } from "@/lib/api";
import { STATUS } from "@/lib/admin-enums";

type TransactionRow = Record<string, unknown> & {
  id: number;
  transaction_no: string;
  date: string;
  payment_method: string;
  order_serial_no?: string;
  amount: string;
  sign: string;
};

type PaymentGateway = { slug: string; name: string };

const DEFAULT_FILTERS = {
  transaction_no: "",
  order_serial_no: "",
  payment_method: "",
  from_date: "",
  to_date: "",
};

export function TransactionsPage() {
  const [paymentGateways, setPaymentGateways] = useState<PaymentGateway[]>([]);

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
  } = useAdminList<TransactionRow>({
    fetchFn: adminTransactionApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<TransactionRow>>,
    defaultParams: DEFAULT_FILTERS,
  });

  useEffect(() => {
    adminSettingsApi.paymentGateway
      .list({
        paginate: 0,
        order_column: "id",
        order_type: "asc",
        status: STATUS.ACTIVE,
      })
      .then((res) => {
        setPaymentGateways(
          ((res.data || []) as Record<string, unknown>[]).map((g) => ({
            slug: String(g.slug || ""),
            name: String(g.name || g.slug || ""),
          })),
        );
      })
      .catch(() => setPaymentGateways([]));
  }, []);

  const handleExport = async () => {
    try {
      const res = await adminTransactionApi.export(filters);
      downloadBlob(res, "transactions.xlsx");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "İşlem Hareketleri" }]} />
      <AdminCard
        title="İşlem Hareketleri"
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
              <Label className="mb-1 block text-xs">İşlem No</Label>
              <Input
                value={String(filters.transaction_no || "")}
                onChange={(e) => setFilters({ ...filters, transaction_no: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Sipariş No</Label>
              <Input
                value={String(filters.order_serial_no || "")}
                onChange={(e) => setFilters({ ...filters, order_serial_no: e.target.value })}
              />
            </div>
            <FormSelect
              label="Ödeme Yöntemi"
              value={String(filters.payment_method || "")}
              onChange={(v) => setFilters({ ...filters, payment_method: v })}
              options={paymentGateways.map((g) => ({ value: g.slug, label: g.name }))}
              placeholder="Tümü"
            />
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
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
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
          <p className="text-center py-8 text-danger">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-center py-8 text-muted">Kayıt bulunamadı</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="py-3 px-2 font-medium">İşlem No</th>
                  <th className="py-3 px-2 font-medium">Tarih</th>
                  <th className="py-3 px-2 font-medium">Ödeme Yöntemi</th>
                  <th className="py-3 px-2 font-medium">Sipariş No</th>
                  <th className="py-3 px-2 font-medium">Tutar</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => {
                  const isPositive = row.sign === "+";
                  return (
                    <tr key={row.id} className="border-b border-border/60 hover:bg-surface/50">
                      <td className="py-3 px-2">{row.transaction_no || "-"}</td>
                      <td className="py-3 px-2">{row.date || "-"}</td>
                      <td className="py-3 px-2">{row.payment_method || "-"}</td>
                      <td className="py-3 px-2">{row.order_serial_no || "-"}</td>
                      <td className="py-3 px-2">
                        <span className={isPositive ? "text-green-600 font-medium" : "text-danger font-medium"}>
                          {row.sign} {row.amount}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
        )}
      </AdminCard>
    </div>
  );
}
