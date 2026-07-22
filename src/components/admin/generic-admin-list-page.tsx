"use client";

import Link from "next/link";
import { Eye, Trash2, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PURCHASE_STATUS,
  RETURN_STATUS,
  PROMOTION_TYPE,
  TAX_TYPE,
} from "@/lib/admin-enums";
import { getAdminModule, type AdminColumn } from "@/lib/admin-module-config";
import { formatCellValue, getNestedValue } from "@/lib/admin-utils";
import { useTranslation } from "@/hooks/use-translation";

type Row = Record<string, unknown> & {
  id?: number;
  product_id?: number;
  variation_names?: string | null;
};

function getRowKey(row: Row, index: number): string | number {
  if (row.id != null) return row.id;
  if (row.product_id != null) {
    const variation = row.variation_names ? String(row.variation_names) : "";
    return variation
      ? `product-${row.product_id}-${variation}`
      : `product-${row.product_id}-${index}`;
  }
  return `row-${index}`;
}

function moduleMenuKey(moduleKey: string): string {
  return moduleKey.replace(/-/g, "_");
}

function moduleTitle(moduleKey: string, fallback: string, t: (key: string) => string): string {
  const key = `menu.${moduleMenuKey(moduleKey)}`;
  const translated = t(key);
  return translated !== key ? translated : fallback;
}

function renderCell(row: Row, col: AdminColumn) {
  const raw = getNestedValue(row, col.key);
  if (col.key === "product_name" && row.variation_names) {
    return (
      <>
        {formatCellValue(raw)}
        <span className="text-muted"> (Varyasyon: {String(row.variation_names)})</span>
      </>
    );
  }
  switch (col.type) {
    case "status":
      return typeof raw === "number" ? <StatusBadge status={raw} /> : formatCellValue(raw);
    case "payment_status":
      return typeof raw === "number" ? PAYMENT_STATUS[raw] || String(raw) : formatCellValue(raw);
    case "order_status":
      return typeof raw === "number" ? ORDER_STATUS[raw] || String(raw) : formatCellValue(raw);
    case "purchase_status":
      return typeof raw === "number" ? PURCHASE_STATUS[raw] || String(raw) : formatCellValue(raw);
    case "return_status":
      return typeof raw === "number" ? RETURN_STATUS[raw] || String(raw) : formatCellValue(raw);
    case "promotion_type":
      return typeof raw === "number" ? PROMOTION_TYPE[raw] || String(raw) : formatCellValue(raw);
    case "tax_type":
      return typeof raw === "number" ? TAX_TYPE[raw] || String(raw) : formatCellValue(raw);
    default:
      return formatCellValue(raw);
  }
}

export function GenericAdminListPage({ moduleKey }: { moduleKey: string }) {
  const mod = getAdminModule(moduleKey);
  const { t } = useTranslation();
  const title = moduleTitle(moduleKey, mod.title, t);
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
  } = useAdminList<Row>({
    fetchFn: mod.api.list as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Row>>,
    defaultParams: mod.defaultParams,
  });

  const handleDelete = async (id: number) => {
    if (!mod.api.delete) return;
    if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    try {
      await mod.api.delete(id);
      toast.success("Kayıt silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    if (!mod.api.export) return;
    try {
      const res = await mod.api.export(filters);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = mod.exportFilename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Dışa aktarma başarısız");
    }
  };

  const hasActions = mod.hasShow || mod.hasDelete;

  return (
    <div>
      <AdminBreadcrumb items={[{ label: title }]} />

      <AdminCard
        title={title}
        actions={
          <>
            {mod.filters && mod.filters.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
                <Filter className="h-4 w-4 mr-1" /> {t("button.filter")}
              </Button>
            )}
            {mod.hasExport && mod.api.export && (
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-1" /> {t("button.excel")}
              </Button>
            )}
          </>
        }
      >
        {showFilters && mod.filters && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-lg"
          >
            {mod.filters.map((f) => (
              <div key={f.key}>
                <Label className="mb-1 block text-xs">{f.label}</Label>
                {f.type === "select" ? (
                  <select
                    value={String(filters[f.key] || "")}
                    onChange={(e) => setFilters({ ...filters, [f.key]: e.target.value })}
                    className="w-full h-11 rounded-lg border border-border px-3 text-sm"
                  >
                    <option value="">—</option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={String(filters[f.key] || "")}
                    onChange={(e) => setFilters({ ...filters, [f.key]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <div className="flex items-end gap-2">
              <Button type="submit" size="sm">
                <Search className="h-4 w-4 mr-1" /> {t("button.search")}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                {t("button.clear")}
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
                    {mod.columns.map((col) => (
                      <th key={col.key} className="pb-3 font-medium">
                        {col.label}
                      </th>
                    ))}
                    {hasActions && <th className="pb-3 font-medium text-right">{t("label.actions")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.map((row, index) => (
                    <tr key={getRowKey(row, index)} className="border-b border-border/50 hover:bg-surface/50">
                      {mod.columns.map((col) => (
                        <td key={col.key} className="py-3 max-w-[220px] truncate">
                          {renderCell(row, col)}
                        </td>
                      ))}
                      {hasActions && (
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            {mod.hasShow && mod.showPermission && (
                              <PermissionGate permission={mod.showPermission}>
                                <Link href={`${mod.routeBase}/show/${row.id}`}>
                                  <Button variant="ghost" size="icon">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </PermissionGate>
                            )}
                            {mod.hasDelete && mod.deletePermission && mod.api.delete && (
                              <PermissionGate permission={mod.deletePermission}>
                                <Button variant="ghost" size="icon" onClick={() => row.id != null && handleDelete(row.id)}>
                                  <Trash2 className="h-4 w-4 text-danger" />
                                </Button>
                              </PermissionGate>
                            )}
                          </div>
                        </td>
                      )}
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
