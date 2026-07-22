import type { SiteSetting } from "@/types";
import { currencyFormat } from "@/lib/currency";

export interface CurrencySource {
  currency_symbol?: string;
  currency_position?: number;
  currency_code?: string;
}

export interface ResolvedCurrency {
  symbol: string;
  position: number;
  code: string;
}

/** Matches Vue ProductDetailsComponent userCurrency computed. */
export function resolveUserCurrency(
  product?: CurrencySource | null,
  user?: CurrencySource | null,
  setting?: SiteSetting | null,
): ResolvedCurrency {
  return {
    symbol:
      product?.currency_symbol ||
      user?.currency_symbol ||
      setting?.site_default_currency_symbol ||
      "₺",
    position:
      product?.currency_position ??
      user?.currency_position ??
      setting?.site_currency_position ??
      10,
    code: product?.currency_code || user?.currency_code || "TRY",
  };
}

export function formatUserCurrencyAmount(
  amount: number,
  setting: SiteSetting | null | undefined,
  currency: ResolvedCurrency,
): string {
  const decimals = setting?.site_digit_after_decimal_point ?? 2;
  return currencyFormat(amount, decimals, currency.symbol, currency.position);
}

export interface PriceDisplaySource {
  price: number;
  old_price: number;
  currency_price?: string;
  old_currency_price?: string;
}

/** Prefer API-formatted strings (same as home ProductCard), fall back to local format. */
export function getProductPriceDisplay(
  source: PriceDisplaySource,
  isOffer: boolean,
  setting: SiteSetting | null | undefined,
  currency: ResolvedCurrency,
) {
  const current =
    source.currency_price ?? formatUserCurrencyAmount(source.price, setting, currency);
  const original =
    source.old_currency_price ??
    formatUserCurrencyAmount(source.old_price, setting, currency);

  return {
    current,
    original: isOffer ? original : null,
  };
}
