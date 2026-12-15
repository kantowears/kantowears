import { describe, expect, it } from "vitest";
import {
  buildInvoicePdfBuffer,
  generateInvoiceNumber,
  parseInvoiceItems,
} from "@/lib/invoices";

describe("Invoice Generation & PDF Builder", () => {
  it("generates unique INV-YYYY-XXXXXX invoice numbers", () => {
    const inv1 = generateInvoiceNumber();
    const inv2 = generateInvoiceNumber();
    expect(inv1).toMatch(/^INV-\d{4}-[A-F0-9]{6}$/);
    expect(inv2).toMatch(/^INV-\d{4}-[A-F0-9]{6}$/);
    expect(inv1).not.toBe(inv2);
  });

  it("parses snapshot invoice items safely", () => {
    const json = JSON.stringify([
      {
        productName: "Kanto Cuban Shirt",
        size: "L",
        colorway: "Obsidian Black",
        quantity: 2,
        unitPrice: 45,
        lineTotal: 90,
      },
    ]);
    const items = parseInvoiceItems(json);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      productName: "Kanto Cuban Shirt",
      size: "L",
      colorway: "Obsidian Black",
      quantity: 2,
      unitPrice: 45,
      lineTotal: 90,
    });
    expect(parseInvoiceItems("invalid-json")).toEqual([]);
  });

  it("builds a valid PDF 1.4 buffer containing invoice and bus park details", () => {
    const buf = buildInvoicePdfBuffer({
      invoiceNumber: "INV-2026-AB12CD",
      invoiceDate: new Date("2026-12-15T12:00:00Z"),
      orderReference: "KNT-2026-112233",
      customerName: "Adaeze Okafor",
      customerPhone: "+234 800 555 1234",
      customerEmail: "adaeze@example.com",
      busParkName: "GIGM Terminal Lekki",
      busParkAddress: "Plot 4 Admiralty Way, Lekki",
      items: [
        {
          productName: "Cuban Knit Shirt",
          size: "M",
          colorway: "Burgundy",
          quantity: 1,
          unitPrice: 50,
          lineTotal: 50,
        },
      ],
      subtotal: 50,
      transportCharge: 5,
      totalAmount: 55,
      paymentStatus: "PAID",
      notes: "Pickup within 48 hours",
    });

    const content = buf.toString("utf8");
    expect(content.startsWith("%PDF-1.4")).toBe(true);
    expect(content).toContain("INV-2026-AB12CD");
    expect(content).toContain("GIGM Terminal Lekki");
    expect(content).toContain("%%EOF");
  });
});
