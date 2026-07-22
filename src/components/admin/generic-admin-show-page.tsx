"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { getAdminModule } from "@/lib/admin-module-config";
import { formatCellValue, getNestedValue } from "@/lib/admin-utils";
import { getApiErrorMessage } from "@/lib/api";

function Field({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-muted mb-1 text-xs">{label}</dt>
      <dd className="font-medium">{formatCellValue(value)}</dd>
    </div>
  );
}

export function GenericAdminShowPage({ moduleKey }: { moduleKey: string }) {
  const mod = getAdminModule(moduleKey);
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    const config = getAdminModule(moduleKey);
    if (!config.api.show) return;
    setLoading(true);
    setError(null);
    config.api
      .show(id)
      .then((res) => setData(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, moduleKey]);

  if (!mod.api.show) {
    return (
      <div className="text-center py-12 text-muted">Detay sayfası mevcut değil.</div>
    );
  }

  if (loading) return <PageLoader />;

  if (error || !data) {
    return (
      <div>
        <AdminBreadcrumb items={[
          { label: mod.title, href: mod.routeBase },
          { label: "Detay" },
        ]} />
        <div className="text-center py-12">
          <p className="text-danger mb-4">{error || "Kayıt bulunamadı"}</p>
          <Link href={mod.routeBase}>
            <Button variant="outline">Listeye Dön</Button>
          </Link>
        </div>
      </div>
    );
  }

  const title = formatCellValue(data.name || data.title || data.reference_no || `#${id}`);

  const extraFields = Object.entries(data).filter(
    ([key, val]) =>
      !["id", "created_at", "updated_at"].includes(key) &&
      typeof val !== "object" &&
      !mod.columns.some((c) => c.key === key || c.key.endsWith(`.${key}`))
  );

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: mod.title, href: mod.routeBase },
        { label: title },
      ]} />

      <AdminCard title={String(title)}>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          {mod.columns.map((col) => (
            <Field key={col.key} label={col.label} value={getNestedValue(data, col.key)} />
          ))}
          {extraFields.slice(0, 12).map(([key, val]) => (
            <Field key={key} label={key.replace(/_/g, " ")} value={val} />
          ))}
        </dl>
        <div className="mt-6 pt-4 border-t border-border">
          <Link href={mod.routeBase}>
            <Button variant="outline" size="sm">Listeye Dön</Button>
          </Link>
        </div>
      </AdminCard>
    </div>
  );
}
