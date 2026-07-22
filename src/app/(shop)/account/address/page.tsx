"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { checkoutApi } from "@/lib/services";
import { AddressFormModal } from "@/components/checkout/address-form-modal";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/spinner";
import { getApiErrorMessage } from "@/lib/api";
import { useTranslation } from "@/hooks/use-translation";
import type { Address } from "@/types";

export default function AddressPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAddress, setEditAddress] = useState<Address | null>(null);

  const load = () => {
    checkoutApi.addresses().then((res) => setAddresses(res.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Bu adresi silmek istediğinize emin misiniz?")) return;
    try {
      await checkoutApi.deleteAddress(id);
      toast.success("Adres silindi");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold">{t("menu.addresses")}</h1>
            <Button
              onClick={() => {
                setEditAddress(null);
                setModalOpen(true);
              }}
              size="sm"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              {t("button.add_new_address")}
            </Button>
          </div>

          {addresses.length === 0 ? (
            <p className="text-muted">{t("label.address")}</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div key={addr.id} className="flex items-start justify-between rounded-xl border border-border p-4">
                  <div>
                    <p className="font-semibold">{addr.full_name}</p>
                    <p className="text-sm text-muted mt-1">{addr.address}</p>
                    <p className="text-sm text-muted">{addr.city}, {addr.state}, {addr.country}</p>
                    <p className="text-sm text-muted">{addr.country_code} {addr.phone}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditAddress(addr);
                        setModalOpen(true);
                      }}
                    >
                      {t("button.edit")}
                    </Button>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      className="p-2 text-danger hover:bg-danger/10 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <AddressFormModal
            open={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setEditAddress(null);
            }}
            editAddress={editAddress}
            onSaved={() => load()}
          />
        </div>
      </div>
    </section>
  );
}
