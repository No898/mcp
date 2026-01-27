/**
 * Convert a display amount to API format (cents as string).
 * Freelo API stores currency as cents in a string format.
 * @example toApiCurrency(1000.25) → "100025"
 */
export function toApiCurrency(amount: number): string {
  return Math.round(parseFloat((amount * 100).toPrecision(15))).toString();
}

/**
 * Convert API format (cents as string) to display amount.
 * @example fromApiCurrency("100025") → 1000.25
 */
export function fromApiCurrency(value: string): number {
  const cents = parseInt(value, 10);
  if (isNaN(cents)) {
    return 0;
  }
  return cents / 100;
}

/**
 * Format a display amount with currency symbol for display purposes.
 */
export function formatCurrency(
  amount: number,
  currency: string = "CZK"
): string {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Format an API currency value (cents string) with currency symbol.
 * @example formatApiCurrency("100025", "CZK") → "1 000,25 Kč"
 */
export function formatApiCurrency(
  value: string,
  currency: string = "CZK"
): string {
  return formatCurrency(fromApiCurrency(value), currency);
}
