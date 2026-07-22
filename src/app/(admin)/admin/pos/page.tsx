"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Search, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import {
  adminProductApi,
  adminPosApi,
  adminPosOrderApi,
  adminSettingsApi,
} from "@/lib/admin-api";
import { contentApi } from "@/lib/services";
import {
  DISCOUNT_FIXED,
  DISCOUNT_PERCENTAGE,
  ORDER_TYPE_POS,
  PAYMENT_TYPE_COD,
  POS_PAYMENT_METHOD,
  SOURCE_POS,
  STATUS,
} from "@/lib/admin-enums";
import { buildQuery } from "@/lib/admin-enums";
import { flattenCategories } from "@/lib/form-errors";
import { getPosDisplayTotal, usePosCartStore } from "@/store/pos-cart-store";
import { getImageUrl } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";
import { currencyFormat } from "@/lib/currency";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { PageLoader } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PosProductModal } from "@/components/admin/pos/pos-product-modal";
import { PosReceiptModal } from "@/components/admin/pos/pos-receipt-modal";

export default function PosPage() {
  const cart = usePosCartStore();
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [products, setProducts] = useState<Record<string, unknown>[]>([]);
  const [categories, setCategories] = useState<{ id: number; label: string }[]>([]);
  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [customers, setCustomers] = useState<{ id: number; name: string }[]>([]);
  const [company, setCompany] = useState<Record<string, unknown>>({});
  const [search, setSearch] = useState({ name: "", category: "", brand: "" });
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("5");
  const [paymentNote, setPaymentNote] = useState("");
  const [discountType, setDiscountType] = useState(String(DISCOUNT_PERCENTAGE));
  const [discountInput, setDiscountInput] = useState("");
  const [discountError, setDiscountError] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<Record<string, unknown> | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [decimals, setDecimals] = useState(2);
  const [symbol, setSymbol] = useState("₺");
  const [position, setPosition] = useState(5);

  const fmt = (n: number) => currencyFormat(n, decimals, symbol, position);
  const displayTotal = getPosDisplayTotal(cart);

  const loadProducts = async (filters = search) => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const res = await adminPosApi.listProducts(
        buildQuery({
          name: filters.name,
          product_category_id: filters.category,
          product_brand_id: filters.brand,
        }),
      );
      setProducts(res.data || []);
    } catch (err) {
      setProducts([]);
      setProductsError(getApiErrorMessage(err));
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoading(true);
      try {
        const [catRes, brandRes, usersRes, companyRes, settingRes] = await Promise.all([
          adminProductApi.categories(),
          adminProductApi.brands({
            order_column: "id",
            order_type: "asc",
            paginate: 0,
            status: STATUS.ACTIVE,
          }),
          adminPosApi.customers(),
          adminSettingsApi.company.get(),
          contentApi.setting(),
        ]);

        if (cancelled) return;

        setCategories(flattenCategories(catRes.data as Record<string, unknown>[]));
        setBrands((brandRes.data || []) as { id: number; name: string }[]);
        const users = (usersRes.data || []) as { id: number; name: string }[];
        setCustomers(users);
        if (users[0]) setCustomerId(String(users[0].id));
        setCompany(companyRes.data as Record<string, unknown>);
        const s = settingRes.data;
        setDecimals(s.site_digit_after_decimal_point ?? 2);
        setSymbol(s.site_default_currency_symbol || "₺");
        setPosition(s.site_default_currency_position ?? 5);
      } catch {
        if (!cancelled) toast.error("POS verileri yüklenemedi");
      } finally {
        if (!cancelled) setLoading(false);
      }

      if (!cancelled) await loadProducts();
    }

    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadProducts();
  };

  const resetFilters = () => {
    const cleared = { name: "", category: "", brand: "" };
    setSearch(cleared);
    loadProducts(cleared);
  };

  const applyDiscount = () => {
    setDiscountError("");
    const val = parseFloat(discountInput);
    if (isNaN(val) || val <= 0) {
      cart.setDiscount(0);
      return;
    }
    if (discountType === String(DISCOUNT_FIXED)) {
      if (val > cart.subtotal) {
        setDiscountError("İndirim ara toplamdan büyük olamaz");
        cart.setDiscount(0);
        return;
      }
      cart.setDiscount(parseFloat(val.toFixed(decimals)));
    } else {
      if (val > 100) {
        setDiscountError("Yüzde 100'den büyük olamaz");
        cart.setDiscount(0);
        return;
      }
      cart.setDiscount(parseFloat(((cart.subtotal * val) / 100).toFixed(decimals)));
    }
  };

  const handleOrder = async () => {
    if (!customerId) {
      toast.error("Müşteri seçin");
      return;
    }
    if (cart.items.length === 0) {
      toast.error("Sepet boş");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        customer_id: Number(customerId),
        subtotal: cart.subtotal,
        discount: cart.discount,
        tax: cart.totalTax,
        total: cart.total,
        order_type: ORDER_TYPE_POS,
        source: SOURCE_POS,
        payment_method: PAYMENT_TYPE_COD,
        pos_payment_method: Number(paymentMethod),
        pos_payment_note: paymentMethod === "5" ? null : paymentNote || null,
        products: JSON.stringify(cart.items),
      };
      const res = await adminPosApi.createOrder(payload);
      const orderId = (res as { data?: { id?: number } }).data?.id;
      cart.resetCart();
      setPaymentMethod("5");
      setPaymentNote("");
      setDiscountInput("");
      toast.success("POS siparişi oluşturuldu");
      if (orderId) {
        const showRes = await adminPosOrderApi.show!(orderId);
        setReceiptOrder(showRes.data as Record<string, unknown>);
        setShowReceipt(true);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const totalProducts = cart.items.reduce((s, i) => s + i.quantity, 0);

  if (loading) return <PageLoader />;

  return (
    <div className="pb-20 md:pb-0">
      <AdminBreadcrumb items={[{ label: "POS" }]} />

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Product area */}
        <div className="flex-1 min-w-0">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input value={search.name} onChange={(e) => setSearch({ ...search, name: e.target.value })} placeholder="Ürün ara..." className="pl-9" />
            </div>
            <select
              value={search.category}
              onChange={(e) => {
                const category = e.target.value;
                const next = { ...search, category };
                setSearch(next);
                loadProducts(next);
              }}
              className="h-11 rounded-lg border border-border px-3 text-sm"
            >
              <option value="">Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={search.brand}
              onChange={(e) => {
                const brand = e.target.value;
                const next = { ...search, brand };
                setSearch(next);
                loadProducts(next);
              }}
              className="h-11 rounded-lg border border-border px-3 text-sm"
            >
              <option value="">Marka</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Ara</Button>
              {(search.name || search.category || search.brand) && (
                <Button type="button" variant="outline" size="sm" onClick={resetFilters}>Temizle</Button>
              )}
            </div>
          </form>

          {productsLoading ? (
            <div className="py-12"><PageLoader /></div>
          ) : productsError ? (
            <p className="text-center text-danger py-12">{productsError}</p>
          ) : products.length === 0 ? (
            <p className="text-center text-muted py-12">Ürün bulunamadı</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map((p) => {
                const isOffer = !!p.is_offer;
                const isFlash = !!p.is_flash_sale || !!p.flash_sale;
                const image = String(p.cover || p.image || "");
                const price = isOffer
                  ? String(p.discounted_price || p.currency_price || p.flat_selling_price || "")
                  : String(p.currency_price || p.flat_selling_price || p.selling_price || "");
                const oldPrice = isOffer
                  ? String(p.currency_price || p.flat_selling_price || "")
                  : "";

                return (
                  <button
                    key={String(p.id)}
                    type="button"
                    onClick={() => setSelectedProductId(Number(p.id))}
                    className="text-left rounded-xl border border-border bg-white overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative aspect-square bg-surface">
                      <Image src={getImageUrl(image)} alt="" fill className="object-cover" />
                      {isOffer && (
                        <span className="absolute top-2 left-2 bg-danger text-white text-xs px-2 py-0.5 rounded">
                          Kampanya
                        </span>
                      )}
                      {isFlash && (
                        <span className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-0.5 rounded">
                          Flash
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium line-clamp-2 mb-1">{String(p.name)}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-primary">{price}</p>
                        {oldPrice && (
                          <del className="text-xs text-danger font-medium">{oldPrice}</del>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart sidebar - desktop */}
        <div className={`hidden lg:block w-[360px] flex-shrink-0 rounded-xl border border-border bg-white overflow-hidden ${cartOpen ? "" : ""}`}>
          <CartPanel
            customers={customers}
            customerId={customerId}
            setCustomerId={setCustomerId}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            paymentNote={paymentNote}
            setPaymentNote={setPaymentNote}
            discountType={discountType}
            setDiscountType={setDiscountType}
            discountInput={discountInput}
            setDiscountInput={setDiscountInput}
            discountError={discountError}
            applyDiscount={applyDiscount}
            fmt={fmt}
            displayTotal={displayTotal}
            submitting={submitting}
            onOrder={handleOrder}
            onReset={() => { cart.resetCart(); setPaymentMethod("5"); setPaymentNote(""); setDiscountInput(""); }}
          />
        </div>
      </div>

      {/* Mobile cart toggle */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-primary text-white py-4 flex items-center justify-center gap-2 shadow-lg"
      >
        <ShoppingBag className="h-5 w-5" />
        {totalProducts} ürün — {fmt(displayTotal)}
      </button>

      {/* Mobile cart overlay */}
      {cartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-white overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-4 py-3 flex justify-between items-center">
            <h3 className="font-bold">Sepet</h3>
            <Button variant="ghost" size="sm" onClick={() => setCartOpen(false)}>Kapat</Button>
          </div>
          <CartPanel
            customers={customers}
            customerId={customerId}
            setCustomerId={setCustomerId}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            paymentNote={paymentNote}
            setPaymentNote={setPaymentNote}
            discountType={discountType}
            setDiscountType={setDiscountType}
            discountInput={discountInput}
            setDiscountInput={setDiscountInput}
            discountError={discountError}
            applyDiscount={applyDiscount}
            fmt={fmt}
            displayTotal={displayTotal}
            submitting={submitting}
            onOrder={() => { handleOrder(); setCartOpen(false); }}
            onReset={() => { cart.resetCart(); setPaymentMethod("5"); setPaymentNote(""); setDiscountInput(""); }}
          />
        </div>
      )}

      <PosProductModal
        productId={selectedProductId || 0}
        open={!!selectedProductId}
        onClose={() => setSelectedProductId(null)}
        decimals={decimals}
        symbol={symbol}
        position={position}
      />

      <PosReceiptModal
        open={showReceipt}
        order={receiptOrder}
        company={company}
        onClose={() => setShowReceipt(false)}
        decimals={decimals}
        symbol={symbol}
        position={position}
      />
    </div>
  );
}

function CartPanel({
  customers, customerId, setCustomerId,
  paymentMethod, setPaymentMethod, paymentNote, setPaymentNote,
  discountType, setDiscountType, discountInput, setDiscountInput,
  discountError, applyDiscount, fmt, displayTotal, submitting, onOrder, onReset,
}: {
  customers: { id: number; name: string }[];
  customerId: string;
  setCustomerId: (v: string) => void;
  paymentMethod: string;
  setPaymentMethod: (v: string) => void;
  paymentNote: string;
  setPaymentNote: (v: string) => void;
  discountType: string;
  setDiscountType: (v: string) => void;
  discountInput: string;
  setDiscountInput: (v: string) => void;
  discountError: string;
  applyDiscount: () => void;
  fmt: (n: number) => string;
  displayTotal: number;
  submitting: boolean;
  onOrder: () => void;
  onReset: () => void;
}) {
  const cart = usePosCartStore();

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full h-11 rounded-lg border border-border px-3 text-sm">
          <option value="">Müşteri seçin</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {cart.items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-8 text-muted text-sm">Sepet boş</div>
      ) : (
        <ul className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.items.map((item, index) => (
            <li key={`${item.product_id}-${item.variation_id}-${index}`} className="flex gap-3 pb-4 border-b border-border/50 last:border-0">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-surface">
                <Image src={getImageUrl(item.image)} alt="" fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.name}</p>
                {item.variation_names && <p className="text-xs text-muted truncate">{item.variation_names}</p>}
                <p className="font-semibold text-sm mt-1">{fmt(item.price)}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1 bg-surface rounded-full px-1">
                    <button type="button" onClick={() => cart.setQuantity(index, item.quantity - 1)} disabled={item.quantity <= 1}><Minus className="h-3 w-3" /></button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button type="button" onClick={() => cart.setQuantity(index, item.quantity + 1)} disabled={item.quantity >= item.stock}><Plus className="h-3 w-3" /></button>
                  </div>
                  <button type="button" onClick={() => cart.removeItem(index)} className="text-danger p-1"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="p-4 border-t space-y-3">
        {cart.items.length > 0 && (
          <>
            <div className="flex">
              <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="w-28 h-10 border border-border rounded-l-lg px-2 text-sm">
                <option value={String(DISCOUNT_PERCENTAGE)}>%</option>
                <option value={String(DISCOUNT_FIXED)}>Sabit</option>
              </select>
              <Input value={discountInput} onChange={(e) => setDiscountInput(e.target.value)} placeholder="İndirim" className="rounded-none border-x-0" />
              <Button type="button" onClick={applyDiscount} className="rounded-l-none">Uygula</Button>
            </div>
            {discountError && <p className="text-xs text-danger">{discountError}</p>}

            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full h-10 border border-border rounded-lg px-3 text-sm">
              {Object.entries(POS_PAYMENT_METHOD).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            {paymentMethod !== "5" && (
              <Input value={paymentNote} onChange={(e) => setPaymentNote(e.target.value)} placeholder={paymentMethod === "10" ? "Kart son 4 hane" : paymentMethod === "15" ? "İşlem no" : "Not"} />
            )}
          </>
        )}

        <ul className="space-y-1 text-sm">
          <li className="flex justify-between"><span>Ara Toplam</span><span>{fmt(cart.subtotal)}</span></li>
          <li className="flex justify-between"><span>Vergi</span><span>{fmt(cart.totalTax)}</span></li>
          <li className="flex justify-between"><span>İndirim</span><span>{fmt(cart.discount)}</span></li>
          <li className="flex justify-between font-bold"><span>Toplam</span><span>{fmt(displayTotal)}</span></li>
        </ul>

        {cart.items.length > 0 && (
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="danger" className="flex-1" onClick={onReset}>İptal</Button>
            <Button type="button" className="flex-1 bg-green-600 hover:bg-green-700" disabled={submitting} onClick={onOrder}>
              {submitting ? "..." : "Sipariş"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
