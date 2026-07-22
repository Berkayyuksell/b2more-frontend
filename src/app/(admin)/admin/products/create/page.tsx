"use client";

import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { ProductForm } from "@/components/admin/product-form";

export default function CreateProductPage() {
  return (
    <div>
      <AdminBreadcrumb items={[
        { label: "Ürünler", href: "/admin/products" },
        { label: "Ürün Ekle" },
      ]} />
      <ProductForm />
    </div>
  );
}
