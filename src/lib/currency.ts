export type CurrencyCode = "NGN";

export const DEFAULT_CURRENCY: CurrencyCode = "NGN";
export const CURRENCY_SYMBOL = "₦";

export function detectCountryFromHeaders(headers: Headers): string | null {
  const candidates = [
    "x-vercel-ip-country",
    "cf-ipcountry",
    "x-country-code",
    "cloudfront-viewer-country",
  ];
  for (const header of candidates) {
    const value = headers.get(header)?.trim();
    if (value && value.toUpperCase() !== "XX") {
      return value.toUpperCase();
    }
  }
  return null;
}

export function detectCurrencyFromClient(): CurrencyCode {
  return "NGN";
}

export function formatNgn(
  amount: number,
  options?: { showDecimals?: boolean }
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = options?.showDecimals && !Number.isInteger(safe);
  return `₦${safe.toLocaleString("en-NG", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  })}`;
}

export function formatAdminNgn(amount: number): string {
  return formatNgn(amount);
}

export function formatMoney(
  amount: number,
  options?: { showDecimals?: boolean }
): string {
  return formatNgn(amount, options);
}
