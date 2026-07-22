"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { adminProductApi } from "@/lib/admin-api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/lib/utils";
import { askLabel } from "@/lib/admin-enums";

export default function AdminProductShowPage() {
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<Record<string, unknown> | null>(null);
  const [tab, setTab] = useState("info");

  useEffect(() => {
    adminProductApi.show(id).then((res) => setProduct(res.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading || !product) return <PageLoader />;

  const images = (product.images as string[]) || [];
  const tabs = [
    { id: "info", label: "Bilgi" },
    { id: "images", label: "Görseller" },
    { id: "offer", label: "Kampanya" },
    { id: "shipping", label: "Kargo & İade" },
  ];

  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Ürünler", href: "/admin/products" },
        { label: String(product.name) },
      ]} />

      <div className="flex gap-2 mb-4 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-muted hover:text-heading"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "info" && (
        <AdminCard title="Ürün Bilgileri">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <Field label="Ad" value={product.name} />
            <Field label="SKU" value={product.sku} />
            <Field label="Kategori" value={product.category_name} />
            <Field label="Marka" value={product.brand_name} />
            <Field label="Alış Fiyatı" value={product.buying_price} />
            <Field label="Satış Fiyatı" value={product.selling_price} />
            <Field label="Birim" value={product.unit_name} />
            <Field label="Ağırlık" value={product.weight} />
            <div><dt className="text-muted mb-1">Durum</dt><dd><StatusBadge status={product.status as number} /></dd></div>
            <Field label="Satın Alınabilir" value={askLabel(product.can_purchasable as number)} />
            <Field label="Stok Bitince Göster" value={askLabel(product.show_stock_out as number)} />
            <Field label="İade Edilebilir" value={askLabel(product.refundable as number)} />
          </dl>
          {product.description != null && String(product.description) !== "" && (
            <div className="mt-6 pt-6 border-t border-border">
              <h3 className="font-semibold mb-2">Açıklama</h3>
              <div className="prose prose-sm max-w-none text-muted" dangerouslySetInnerHTML={{ __html: String(product.description) }} />
            </div>
          )}
        </AdminCard>
      )}

      {tab === "images" && (
        <AdminCard title="Görseller">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.length ? images.map((img, i) => (
              <Image key={i} src={getImageUrl(img)} alt="" width={200} height={200} className="rounded-lg object-cover aspect-square" unoptimized />
            )) : (
              product.image ? (
                <Image src={getImageUrl(String(product.image))} alt="" width={200} height={200} className="rounded-lg object-cover" unoptimized />
              ) : (
                <p className="text-muted col-span-full">Görsel yok</p>
              )
            )}
          </div>
        </AdminCard>
      )}

      {tab === "offer" && (
        <AdminCard title="Kampanya">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <Field label="Başlangıç" value={product.offer_start_date} />
            <Field label="Bitiş" value={product.offer_end_date} />
            <Field label="İndirim %" value={product.discount} />
            <Field label="Flash Sale" value={askLabel(product.add_to_flash_sale as number)} />
          </dl>
        </AdminCard>
      )}

      {tab === "shipping" && (
        <AdminCard title="Kargo & İade">
          <dl className="grid grid-cols-2 gap-4 text-sm mb-4">
            <Field label="Kargo Tipi" value={product.shipping_type} />
            <Field label="Kargo Ücreti" value={product.shipping_cost} />
          </dl>
          {product.shipping_and_return != null && String(product.shipping_and_return) !== "" && (
            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: String(product.shipping_and_return) }} />
          )}
        </AdminCard>
      )}

      <div className="mt-4">
        <Link href="/admin/products"><Button variant="outline">Listeye Dön</Button></Link>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-muted mb-1">{label}</dt>
      <dd className="font-medium">{value != null && value !== "" ? String(value) : "-"}</dd>
    </div>
  );
}
