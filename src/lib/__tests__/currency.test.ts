import { describe, it, expect } from "vitest";
import {
  convertFromUsd,
  currencyForCountry,
  detectCountryFromHeaders,
  formatAdminNgn,
  formatMoney,
  ngnToUsd,
  usdToNgn,
} from "@/lib/currency";

describe("Location-responsive currency helpers", () => {
  it("maps NG to NGN and other countries to USD", () => {
    expect(currencyForCountry("NG")).toBe("NGN");
    expect(currencyForCountry("ng")).toBe("NGN");
    expect(currencyForCountry("US")).toBe("USD");
    expect(currencyForCountry("GB")).toBe("USD");
    expect(currencyForCountry("CA")).toBe("USD");
    expect(currencyForCountry("XX")).toBeNull();
    expect(currencyForCountry(null)).toBeNull();
  });

  it("detects country from standard CDN/proxy geo headers", () => {
    const vercelHeaders = new Headers({ "x-vercel-ip-country": "ng" });
    expect(detectCountryFromHeaders(vercelHeaders)).toBe("NG");

    const cfHeaders = new Headers({ "cf-ipcountry": "US" });
    expect(detectCountryFromHeaders(cfHeaders)).toBe("US");

    const emptyHeaders = new Headers();
    expect(detectCountryFromHeaders(emptyHeaders)).toBeNull();
  });

  it("converts and formats USD and NGN prices", () => {
    expect(convertFromUsd(45, "USD", 1600)).toBe(45);
    expect(convertFromUsd(45, "NGN", 1600)).toBe(72000);

    expect(formatMoney(45, "USD")).toBe("$45");
    expect(formatMoney(45, "USD", { showDecimals: true })).toBe("$45.00");
    expect(formatMoney(45, "NGN", { rate: 1600 })).toBe("₦72,000");
    expect(formatAdminNgn(12, 1600)).toBe("₦19,200");
    expect(usdToNgn(12, 1600)).toBe(19200);
    expect(ngnToUsd(19200, 1600)).toBe(12);
  });
});
