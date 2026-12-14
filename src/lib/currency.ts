export type CurrencyCode = "NGN" | "USD";

const DEFAULT_USD_TO_NGN_RATE = 1600;

export function getUsdToNgnRate(): number {
  const raw = Number(process.env.NEXT_PUBLIC_USD_TO_NGN_RATE);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_USD_TO_NGN_RATE;
}

export function currencyForCountry(
  countryCode?: string | null
): CurrencyCode | null {
  if (!countryCode) return null;
  const code = countryCode.trim().toUpperCase();
  if (!code || code === "XX" || code === "T1") return null;
  return code === "NG" ? "NGN" : "USD";
}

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
  if (typeof window === "undefined") return "USD";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz.toLowerCase() === "africa/lagos") {
      return "NGN";
    }
    const lang = navigator.language || "";
    if (lang.toLowerCase() === "en-ng" || lang.toLowerCase().endsWith("-ng")) {
      return "NGN";
    }
  } catch {
    // Ignore Intl/navigator access errors
  }
  return "USD";
}

export function convertFromUsd(
  usdAmount: number,
  currency: CurrencyCode,
  rate = getUsdToNgnRate()
): number {
  if (currency === "NGN") {
    return Math.round(usdAmount * rate);
  }
  return usdAmount;
}

export function usdToNgn(usdAmount: number, rate = getUsdToNgnRate()): number {
  return Math.round(usdAmount * rate);
}

export function ngnToUsd(ngnAmount: number, rate = getUsdToNgnRate()): number {
  if (!Number.isFinite(ngnAmount) || ngnAmount <= 0) return 0;
  return Number((ngnAmount / rate).toFixed(4));
}

export function formatAdminNgn(
  usdAmount: number,
  rate = getUsdToNgnRate()
): string {
  return formatMoney(usdAmount, "NGN", { rate });
}

export function formatMoney(
  usdAmount: number,
  currency: CurrencyCode,
  options?: { showDecimals?: boolean; rate?: number }
): string {
  const converted = convertFromUsd(usdAmount, currency, options?.rate);

  if (currency === "NGN") {
    return `₦${converted.toLocaleString("en-NG", {
      maximumFractionDigits: 0,
    })}`;
  }

  const hasDecimals = !Number.isInteger(converted);
  const digits = options?.showDecimals || hasDecimals ? 2 : 0;
  return `$${converted.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}
