"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { adminPushNotificationApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

type PushDetail = {
  id: number;
  title: string;
  description: string;
  customer?: string;
  image?: string;
};

export function PushNotificationShowContent({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PushDetail | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    adminPushNotificationApi
      .show(id)
      .then((res) => setData(res.data as PushDetail))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;

  if (error || !data) {
    return (
      <div>
        <AdminBreadcrumb
          items={[
            { label: "Push Bildirimleri", href: "/admin/push-notifications" },
            { label: "Detay" },
          ]}
        />
        <div className="text-center py-12">
          <p className="text-danger mb-4">{error || "Kayıt bulunamadı"}</p>
          <Link href="/admin/push-notifications">
            <Button variant="outline">Listeye Dön</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: "Push Bildirimleri", href: "/admin/push-notifications" },
          { label: data.title },
        ]}
      />
      <AdminCard title={data.title}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
          {data.image && (
            <div className="sm:col-span-5">
              <Image
                src={getImageUrl(data.image)}
                alt={data.title}
                width={480}
                height={320}
                className="w-full rounded-lg border border-border object-cover"
                unoptimized
              />
            </div>
          )}
          <div className={data.image ? "sm:col-span-7" : "sm:col-span-12"}>
            {data.customer && (
              <span className="inline-block mb-3 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                {data.customer}
              </span>
            )}
            <p className="text-sm text-muted whitespace-pre-wrap">{data.description || "-"}</p>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-border">
          <Link href="/admin/push-notifications">
            <Button variant="outline" size="sm">
              Listeye Dön
            </Button>
          </Link>
        </div>
      </AdminCard>
    </div>
  );
}
