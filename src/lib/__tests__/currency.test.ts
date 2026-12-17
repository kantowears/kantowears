import { describe, it, expect } from "vitest";
import {
  detectCountryFromHeaders,
  detectCurrencyFromClient,
  formatAdminNgn,
  formatMoney,
  formatNgn,
} from "@/lib/currency";

describe("NGN currency helpers", () => {
  it("always defaults client currency to NGN", () => {
    expect(detectCurrencyFromClient()).toBe("NGN");
  });

  it("detects country from standard CDN/proxy geo headers", () => {
    const vercelHeaders = new Headers({ "x-vercel-ip-country": "ng" });
    expect(detectCountryFromHeaders(vercelHeaders)).toBe("NG");

    const cfHeaders = new Headers({ "cf-ipcountry": "US" });
    expect(detectCountryFromHeaders(cfHeaders)).toBe("US");

    const emptyHeaders = new Headers();
    expect(detectCountryFromHeaders(emptyHeaders)).toBeNull();
  });

  it("formats NGN prices directly without conversion", () => {
    expect(formatNgn(72000)).toBe("₦72,000");
    expect(formatNgn(72000.5, { showDecimals: true })).toBe("₦72,000.50");
    expect(formatMoney(45000)).toBe("₦45,000");
    expect(formatAdminNgn(19200)).toBe("₦19,200");
  });
});
