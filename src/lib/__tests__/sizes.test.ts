import { describe, expect, it } from "vitest";
import { formatSizeWithCode, getSizeLabel } from "../sizes";

describe("size formatting helpers", () => {
  it("maps standard size codes to full names", () => {
    expect(getSizeLabel("S")).toBe("Small");
    expect(getSizeLabel("M")).toBe("Medium");
    expect(getSizeLabel("L")).toBe("Large");
    expect(getSizeLabel("XL")).toBe("Extra Large");
    expect(getSizeLabel("ONE SIZE")).toBe("One Size");
  });

  it("formats size with code for standard sizes and avoids duplication for ONE SIZE", () => {
    expect(formatSizeWithCode("S")).toBe("Small (S)");
    expect(formatSizeWithCode("M")).toBe("Medium (M)");
    expect(formatSizeWithCode("L")).toBe("Large (L)");
    expect(formatSizeWithCode("XL")).toBe("Extra Large (XL)");
    expect(formatSizeWithCode("ONE SIZE")).toBe("One Size");
  });

  it("falls back gracefully for unknown size values", () => {
    expect(getSizeLabel("XXL")).toBe("XXL");
    expect(formatSizeWithCode("XXL")).toBe("XXL");
  });
});
