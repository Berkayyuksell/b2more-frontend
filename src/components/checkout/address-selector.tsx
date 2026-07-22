"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/use-translation";
import { AddressFormModal } from "@/components/checkout/address-form-modal";
import type { Address } from "@/types";

interface AddressSelectorProps {
  title: string;
  addresses: Address[];
  selected?: Partial<Address>;
  onSelect: (address: Address) => void;
  onAddressSaved: (address: Address) => void;
}

export function AddressSelector({
  title,
  addresses,
  selected,
  onSelect,
  onAddressSaved,
}: AddressSelectorProps) {
  const { t } = useTranslation();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  useEffect(() => {
    if (addresses.length > 0 && !selected?.id) {
      onSelect(addresses[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addresses, selected?.id]);

  const openCreate = () => {
    setEditingAddress(null);
    setModalOpen(true);
  };

  const openEdit = () => {
    if (selected?.id) {
      setEditingAddress(selected as Address);
      setModalOpen(true);
    }
  };

  const handleSaved = (address: Address) => {
    onAddressSaved(address);
    onSelect(address);
  };

  return (
    <>
      <div className="rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-border">
          <h4 className="font-bold capitalize">{title}</h4>
          <div className="flex flex-wrap items-center gap-3">
            {selected?.id ? (
              <button
                type="button"
                onClick={openEdit}
                className="px-3 h-8 inline-flex items-center gap-2 rounded-full bg-[#E6FFF0] text-success text-sm font-medium"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t("button.edit")}
              </button>
            ) : null}
            <button
              type="button"
              onClick={openCreate}
              className="px-3 h-8 inline-flex items-center gap-2 rounded-full bg-[#FFF4F1] text-primary text-sm font-medium"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("button.add_new")}
            </button>
          </div>
        </div>

        {addresses.length === 0 ? (
          <p className="p-4 text-sm text-muted">{t("label.address")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
            {addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => onSelect(addr)}
                className={cn(
                  "py-3 px-4 rounded-lg cursor-pointer border text-left text-sm transition-all duration-300",
                  selected?.id === addr.id
                    ? "border-primary/50 bg-[#FFF4F1]"
                    : "border-[#F7F7F7] bg-[#F7F7F7] hover:border-primary/30",
                )}
              >
                <span className="block text-base font-medium capitalize mb-1">{addr.full_name}</span>
                {addr.phone && (
                  <span className="block leading-6 text-muted">
                    {addr.country_code} {addr.phone},
                  </span>
                )}
                {addr.email && <span className="block leading-6 text-muted">{addr.email},</span>}
                {addr.state && <span className="block leading-6 text-muted">{addr.state},</span>}
                {addr.city && <span className="block leading-6 text-muted">{addr.city},</span>}
                {addr.country && <span className="block leading-6 text-muted">{addr.country},</span>}
                {addr.address && (
                  <span className="block leading-6 text-muted">
                    {addr.address}
                    {addr.zip_code ? "," : ""}
                  </span>
                )}
                {addr.zip_code && <span className="block leading-6 text-muted">{addr.zip_code}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <AddressFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAddress(null);
        }}
        editAddress={editingAddress}
        onSaved={handleSaved}
      />
    </>
  );
}
