"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { adminRoleApi, type PermissionNode } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { AdminCard } from "@/components/admin/admin-table";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

function collectInitialPermissions(nodes: PermissionNode[]) {
  const selected = new Set<number>();
  const disabled: Record<number, boolean> = {};
  const checked: Record<number, boolean> = {};

  nodes.forEach((parent) => {
    if (parent.access) {
      selected.add(parent.id);
      disabled[parent.id] = true;
      checked[parent.id] = true;
    }
    parent.children?.forEach((child) => {
      if (child.access) selected.add(child.id);
      disabled[child.id] = parent.access ? true : !!child.access;
      checked[child.id] = !!child.access;
    });
  });

  return { selected, disabled, checked };
}

export function RolePermissionsPage({ roleId }: { roleId: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<PermissionNode[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [disabled, setDisabled] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminRoleApi.show(roleId),
      adminRoleApi.permissions(roleId),
    ])
      .then(([roleRes, permRes]) => {
        setRoleName(String(roleRes.data?.name || ""));
        const nodes = (permRes.data || []) as PermissionNode[];
        setPermissions(nodes);
        const init = collectInitialPermissions(nodes);
        setSelected(init.selected);
        setDisabled(init.disabled);
        setChecked(init.checked);
      })
      .catch(() => toast.error("Yetkiler yüklenemedi"))
      .finally(() => setLoading(false));
  }, [roleId]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePermission = (permission: PermissionNode, isParent: boolean, enabled: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (enabled) next.add(permission.id);
      else next.delete(permission.id);
      return next;
    });

    setChecked((prev) => ({ ...prev, [permission.id]: enabled }));

    if (isParent && permission.children?.length) {
      setDisabled((prev) => {
        const next = { ...prev };
        permission.children!.forEach((child) => {
          next[child.id] = enabled;
        });
        return next;
      });
      setChecked((prev) => {
        const next = { ...prev };
        permission.children!.forEach((child) => {
          next[child.id] = enabled;
        });
        return next;
      });
      setSelected((prev) => {
        const next = new Set(prev);
        permission.children!.forEach((child) => {
          if (enabled) next.add(child.id);
          else next.delete(child.id);
        });
        return next;
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRoleApi.updatePermissions(roleId, Array.from(selected));
      toast.success("Yetkiler kaydedildi");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  const childLabels = ["Oluştur", "Güncelle", "Sil", "Görüntüle"];

  return (
    <div>
      <AdminBreadcrumb
        items={[
          { label: "Rol ve Yetkiler", href: "/admin/settings/role" },
          { label: roleName || `#${roleId}` },
        ]}
      />

      <div className="mb-4">
        <Link href="/admin/settings/role">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" /> Listeye Dön
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSave}>
        <AdminCard title={`Rol ve Yetkiler (${roleName})`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-3 pr-4 w-10">#</th>
                  <th className="pb-3 font-medium">Sayfa</th>
                  {childLabels.map((label) => (
                    <th key={label} className="pb-3 font-medium text-center w-24">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissions.map((parent) => (
                  <tr key={parent.id} className="border-b border-border/50">
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        checked={!!checked[parent.id]}
                        onChange={(e) => togglePermission(parent, true, e.target.checked)}
                        className="accent-primary h-4 w-4"
                      />
                    </td>
                    <td className="py-3 font-medium capitalize">{parent.title}</td>
                    {parent.children?.length ? (
                      parent.children.map((child) => (
                        <td key={child.id} className="py-3 text-center">
                          <input
                            type="checkbox"
                            checked={!!checked[child.id]}
                            disabled={!disabled[child.id]}
                            onChange={(e) => togglePermission(child, false, e.target.checked)}
                            className="accent-primary h-4 w-4 disabled:opacity-40"
                          />
                        </td>
                      ))
                    ) : (
                      <td colSpan={4} />
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 pt-4 border-t border-border">
            <Button type="submit" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </AdminCard>
      </form>
    </div>
  );
}
