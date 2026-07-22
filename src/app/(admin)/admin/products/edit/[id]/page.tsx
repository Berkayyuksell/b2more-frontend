"use client";

import { useParams } from "next/navigation";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { ProductForm } from "@/components/admin/product-form";

export default function EditProductPage() {
  const params = useParams();
  const id = params.id as string;
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Ürünler", href: "/admin/products" },
        { label: "Düzenle" },
      ]} />
      <ProductForm productId={id} />
    </div>
  );
}
