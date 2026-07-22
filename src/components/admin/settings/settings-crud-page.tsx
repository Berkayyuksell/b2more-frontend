"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminSettingsApi } from "@/lib/admin-api";
import { useAdminList } from "@/hooks/use-admin-list";
import { parseFieldErrors, type FieldErrors } from "@/lib/form-errors";
import { getApiErrorMessage } from "@/lib/api";
import type { SettingsCrudModule, SettingsField } from "@/lib/admin-settings-config";
import { STATUS_OPTIONS, TAX_TYPE_OPTIONS } from "@/lib/admin-settings-config";
import { STATUS } from "@/lib/admin-enums";
import { AdminCard, AdminPagination } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, RadioGroup } from "@/components/admin/forms/form-fields";

type Row = Record<string, unknown> & { id: number };

function FormFieldInput({
  field,
  value,
  onChange,
  errors,
}: {
  field: SettingsField;
  value: unknown;
  onChange: (v: unknown) => void;
  errors: FieldErrors;
}) {
  if (field.type === "textarea") {
    return (
      <div className="sm:col-span-2">
        <Label className="mb-1 block text-sm">{field.label}{field.required && " *"}</Label>
        <textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-h-[80px] rounded-lg border border-border px-3 py-2 text-sm"
        />
        <FieldError errors={errors} field={field.key} />
      </div>
    );
  }
  if (field.type === "status") {
    return (
      <RadioGroup
        label={field.label}
        name={field.key}
        value={Number(value ?? STATUS.ACTIVE)}
        onChange={(v) => onChange(v)}
        options={STATUS_OPTIONS}
      />
    );
  }
  if (field.type === "tax_type") {
    return (
      <RadioGroup
        label={field.label}
        name={field.key}
        value={Number(value ?? 5)}
        onChange={(v) => onChange(v)}
        options={TAX_TYPE_OPTIONS}
      />
    );
  }
  return (
    <div>
      <Label className="mb-1 block text-sm">{field.label}{field.required && " *"}</Label>
      <Input value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
      <FieldError errors={errors} field={field.key} />
    </div>
  );
}

export function SettingsCrudPage({ config }: { config: SettingsCrudModule }) {
  const api = useMemo(
    () => adminSettingsApi.crud(config.apiPath, {
      updateMethod: config.updateMethod,
      updatePath: config.updatePath,
    }),
    [config.apiPath, config.updateMethod, config.updatePath],
  );

  const { loading, items, page, setPage, lastPage, total, reload } = useAdminList<Row>({
    fetchFn: ((params) => api.list(params)) as (params: Record<string, unknown>) => Promise<import("@/types").PaginatedResponse<Row>>,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>(config.defaults);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const openCreate = () => {
    setEditId(null);
    setForm({ ...config.defaults });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: Row) => {
    setEditId(row.id);
    setForm(Object.fromEntries(config.formFields.map((f) => [f.key, row[f.key] ?? config.defaults[f.key] ?? ""])));
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editId) {
        await api.update(editId, form);
        toast.success("Kayıt güncellendi");
      } else {
        await api.create(form);
        toast.success("Kayıt eklendi");
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setErrors(parseFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    try {
      await api.delete(id);
      toast.success("Kayıt silindi");
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <AdminCard
        title={config.title}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-1" /> {config.addLabel || "Ekle"}
          </Button>
        }
      >
        {loading ? <PageLoader /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    {config.columns.map((col) => (
                      <th key={col.key} className="pb-3 font-medium">{col.label}</th>
                    ))}
                    <th className="pb-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.id} className="border-b border-border/50">
                      {config.columns.map((col) => (
                        <td key={col.key} className="py-3">
                          {col.type === "status"
                            ? <StatusBadge status={Number(row[col.key] ?? STATUS.ACTIVE)} />
                            : String(row[col.key] ?? "-")}
                        </td>
                      ))}
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(row.id)}>
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editId ? "Düzenle" : config.addLabel || "Ekle"}</h3>
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {config.formFields.map((field) => (
                  <FormFieldInput
                    key={field.key}
                    field={field}
                    value={form[field.key]}
                    onChange={(v) => setForm((f) => ({ ...f, [field.key]: v }))}
                    errors={errors}
                  />
                ))}
              </div>
              <div className="flex gap-2 mt-6">
                <Button type="submit" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>İptal</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
