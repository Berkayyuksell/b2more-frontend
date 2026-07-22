import type { CartItem, Tax, User } from "@/types";

function calculateItemTaxes(item: CartItem): { taxes: Tax[]; totalTax: number } {
  if (!item.taxes?.length) {
    return { taxes: item.taxes || [], totalTax: Number(item.total_tax) || 0 };
  }

  let lineTax = 0;
  const taxes: Tax[] = [];

  for (const tax of item.taxes) {
    if (tax.tax_rate > 0) {
      const taxAmount = (Number(item.price) / 100) * Number(tax.tax_rate);
      lineTax += taxAmount;
      taxes.push({
        ...tax,
        tax_rate: Number(tax.tax_rate),
        tax_amount: taxAmount,
      });
    }
  }

  return {
    taxes,
    totalTax: lineTax * Number(item.quantity),
  };
}

/** Vue frontendCart taxCalculation + subtotal satır hesapları */
export function normalizeCartItem(item: CartItem): CartItem {
  const quantity = Number(item.quantity) || 0;
  const price = Number(item.price) || 0;
  const discount = Number(item.discount) || 0;
  const { taxes, totalTax } = calculateItemTaxes({ ...item, quantity, price });
  const subtotal = price * quantity;
  const total = subtotal + totalTax - discount;

  return {
    ...item,
    quantity,
    price,
    discount,
    old_price: Number(item.old_price) || 0,
    taxes,
    total_tax: totalTax,
    subtotal,
    total,
    total_price: subtotal,
  };
}

export function normalizeCartItems(items: CartItem[]): CartItem[] {
  return items.map(normalizeCartItem);
}

export function getLimitedProductsQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => (item.limit_status ? sum + item.quantity : sum), 0);
}

export function getCartProgress(items: CartItem[], limitMoney: number): number {
  if (!limitMoney || limitMoney <= 0) return 100;
  const cartTotal = items.reduce((sum, item) => sum + item.total, 0);
  return Math.min(Math.round((cartTotal / limitMoney) * 100), 100);
}

export function isCheckoutAvailable(items: CartItem[], user: User | null): boolean {
  if (!user) return false;

  if (user.customer_limit_money > 0) {
    const cartTotal = items.reduce((sum, item) => sum + item.total, 0);
    if (cartTotal < user.customer_limit_money) return false;
  }

  if (user.customer_limit_piece > 0) {
    const hasLimitedProducts = items.some((item) => item.limit_status);
    if (hasLimitedProducts) {
      return getLimitedProductsQuantity(items) >= user.customer_limit_piece;
    }
  }

  return true;
}
