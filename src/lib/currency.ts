export function currencyFormat(
  amount: number | string | null | undefined,
  decimals = 2,
  symbol = "₺",
  position: number | string = 5
): string {
  const parsed = typeof amount === "string" ? parseFloat(amount) : amount;
  const num = typeof parsed === "number" && Number.isFinite(parsed) ? parsed : 0;
  const formatted = num.toFixed(decimals);
  const pos = typeof position === "string" ? parseInt(position, 10) : position;
  // 5 = left, 10 = right
  return pos === 5 ? `${symbol}${formatted}` : `${formatted}${symbol}`;
}
