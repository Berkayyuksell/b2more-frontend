"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import { adminPromotionApi, adminProductApi } from "@/lib/admin-api";
import { STATUS } from "@/lib/admin-enums";
import { useAdminList } from "@/hooks/use-admin-list";
import { getApiErrorMessage } from "@/lib/api";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Row = Record<string, unknown> & { id: number };

export function PromotionProductsPanel({ promotionId }: { promotionId: string }) {
  const [products, setProducts] = useState<{ id: number; name: string }[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [adding, setAdding] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const {
    loading, items, page, setPage, lastPage, total, reload,
  } = useAdminList<Row>({
    fetchFn: ((params) => adminPromotionApi.products.list(promotionId, params)) as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Row>>,
  });

  useEffect(() => {
    adminProductApi.list({
      paginate: 0,
      order_column: "id",
      order_type: "asc",
      status: STATUS.ACTIVE,
    }).then((res) => {
      setProducts((res.data || []) as { id: number; name: string }[]);
    });
  }, []);

  const handleAdd = async () => {
    if (!selectedProductId) return;
    setAdding(true);
    try {
      await adminPromotionApi.products.add(promotionId, { product_id: Number(selectedProductId) });
      toast.success("Ürün eklendi");
      setSelectedProductId("");
      setShowAdd(false);
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (productId: number) => {
    if (!confirm("Bu ürünü kampanyadan kaldırmak istiyor musunuz?")) return;
    try {
      await adminPromotionApi.products.delete(promotionId, productId);
      toast.success("Ürün kaldırıldı");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminCard
      title="Kampanya Ürünleri"
      actions={
        <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4 mr-1" /> Ürün Ekle
        </Button>
      }
    >
      {showAdd && (
        <div className="flex flex-wrap gap-3 mb-6 p-4 bg-surface rounded-lg">
          <div className="flex-1 min-w-[200px]">
            <Label className="mb-1 block text-xs">Ürün</Label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full h-11 rounded-lg border border-border px-3 text-sm"
            >
              <option value="">Seçin</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button size="sm" disabled={adding || !selectedProductId} onClick={handleAdd}>Ekle</Button>
            <Button size="sm" variant="outline" onClick={() => setShowAdd(false)}>İptal</Button>
          </div>
        </div>
      )}

      {loading ? <PageLoader /> : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-3 font-medium">Ürün</th>
                  <th className="pb-3 font-medium">Fiyat</th>
                  <th className="pb-3 font-medium">Durum</th>
                  <th className="pb-3 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="border-b border-border/50">
                    <td className="py-3">{String(row.promotion_product_name || row.name || "-")}</td>
                    <td className="py-3">
                      {row.is_offer
                        ? String(row.discounted_price || row.currency_price)
                        : String(row.currency_price || "-")}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={Number(row.promotion_product_status ?? row.status ?? STATUS.ACTIVE)} />
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && <p className="text-center text-muted py-8">Ürün eklenmemiş</p>}
          </div>
          <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
        </>
      )}
    </AdminCard>
  );
}
