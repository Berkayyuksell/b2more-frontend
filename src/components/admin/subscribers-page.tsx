"use client";

import { useState } from "react";
import { Trash2, Mail, Download, Filter, Search, X } from "lucide-react";
import { toast } from "sonner";
import { adminSubscriberApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/admin/forms/form-fields";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import { downloadBlob } from "@/lib/admin-api";

type SubscriberRow = Record<string, unknown> & {
  id: number;
  email: string;
  date_time: string;
};

const DEFAULT_FILTERS = {
  email: "",
  from_date: "",
  to_date: "",
};

const DEFAULT_MAIL = {
  subject: "",
  message: "",
};

export function SubscribersPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [mailForm, setMailForm] = useState(DEFAULT_MAIL);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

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
  } = useAdminList<SubscriberRow>({
    fetchFn: adminSubscriberApi.list as (
      params: Record<string, unknown>,
    ) => Promise<import("@/types").PaginatedResponse<SubscriberRow>>,
    defaultParams: DEFAULT_FILTERS,
  });

  const openMailModal = () => {
    setMailForm(DEFAULT_MAIL);
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setMailForm(DEFAULT_MAIL);
    setErrors({});
  };

  const handleSendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSubscriberApi.sendEmail(mailForm);
      toast.success("E-posta gönderildi");
      closeModal();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu aboneyi silmek istediğinize emin misiniz?")) return;
    try {
      await adminSubscriberApi.delete(id);
      toast.success("Abone silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminSubscriberApi.export(filters);
      downloadBlob(res, "subscribers.xlsx");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminBreadcrumb items={[{ label: "Aboneler" }]} />
      <AdminCard
        title="Aboneler"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4 mr-1" /> Filtre
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" /> Excel
            </Button>
            <PermissionGate permission="subscribers">
              <Button size="sm" onClick={openMailModal}>
                <Mail className="h-4 w-4 mr-1" /> E-posta Gönder
              </Button>
            </PermissionGate>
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
              <Label className="mb-1 block text-xs">E-posta</Label>
              <Input
                value={String(filters.email || "")}
                onChange={(e) => setFilters({ ...filters, email: e.target.value })}
              />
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
            <div className="flex items-end gap-2">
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
                  <th className="py-3 px-2 font-medium">E-posta</th>
                  <th className="py-3 px-2 font-medium">Tarih</th>
                  <th className="py-3 px-2 font-medium w-16">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="border-b border-border/60 hover:bg-surface/50">
                    <td className="py-3 px-2">{row.email || "-"}</td>
                    <td className="py-3 px-2">{row.date_time || "-"}</td>
                    <td className="py-3 px-2">
                      <PermissionGate permission="subscribers">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-danger"
                          onClick={() => handleDelete(row.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </PermissionGate>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <AdminPagination page={page} lastPage={lastPage} total={total} onPageChange={setPage} />
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold">Abonelere E-posta Gönder</h3>
              <button type="button" onClick={closeModal} className="p-1 rounded hover:bg-surface">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSendMail} className="p-4 space-y-4">
              <div>
                <Label className="mb-1 block text-sm">
                  Konu <span className="text-danger">*</span>
                </Label>
                <Input
                  value={mailForm.subject}
                  onChange={(e) => setMailForm({ ...mailForm, subject: e.target.value })}
                />
                <FieldError errors={errors} field="subject" />
              </div>
              <div>
                <Label className="mb-1 block text-sm">
                  Mesaj <span className="text-danger">*</span>
                </Label>
                <textarea
                  value={mailForm.message}
                  onChange={(e) => setMailForm({ ...mailForm, message: e.target.value })}
                  rows={6}
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                />
                <FieldError errors={errors} field="message" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Gönderiliyor..." : "Gönder"}
                </Button>
                <Button type="button" variant="outline" onClick={closeModal}>
                  Kapat
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
