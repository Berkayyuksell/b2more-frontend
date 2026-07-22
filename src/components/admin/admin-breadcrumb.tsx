"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

export function AdminBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted mb-4">
      <Link href="/admin/dashboard" className="hover:text-primary">Dashboard</Link>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5" />
          {item.href ? (
            <Link href={item.href} className="hover:text-primary capitalize">{item.label}</Link>
          ) : (
            <span className="text-heading capitalize">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
