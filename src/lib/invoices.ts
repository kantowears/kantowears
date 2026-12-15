import crypto from "crypto";
import { BUSINESS_INFO } from "@/lib/business-info";
import { formatAdminNgn } from "@/lib/currency";

export interface InvoiceItemSnapshot {
  productName: string;
  size: string;
  colorway: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface InvoicePdfInput {
  invoiceNumber: string;
  invoiceDate: Date | string;
  orderReference: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  busParkName: string;
  busParkAddress: string;
  items: InvoiceItemSnapshot[];
  subtotal: number;
  transportCharge: number;
  totalAmount: number;
  paymentStatus: string;
  notes?: string | null;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `INV-${year}-${suffix}`;
}

export function parseInvoiceItems(itemsJson: string): InvoiceItemSnapshot[] {
  try {
    const parsed = JSON.parse(itemsJson) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      productName: String(item.productName || ""),
      size: String(item.size || ""),
      colorway: String(item.colorway || ""),
      quantity: Number(item.quantity || 0),
      unitPrice: Number(item.unitPrice || 0),
      lineTotal: Number(item.lineTotal || 0),
    }));
  } catch {
    return [];
  }
}

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, (ch) => (ch === "₦" ? "NGN " : " "))
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/**
 * Generates a valid single-page A4 PDF document for a KANTO invoice without external dependencies.
 */
export function buildInvoicePdfBuffer(invoice: InvoicePdfInput): Buffer {
  const lines: Array<{ text: string; size: number; bold?: boolean; y: number; x?: number }> = [];
  let y = 790;

  const push = (text: string, size = 10, bold = false, x = 48, step = 15) => {
    lines.push({ text, size, bold, x, y });
    y -= step;
  };

  push(BUSINESS_INFO.legalName, 18, true, 48, 18);
  push(BUSINESS_INFO.tagline, 9, false, 48, 13);
  push(`${BUSINESS_INFO.address} | ${BUSINESS_INFO.supportPhone} | ${BUSINESS_INFO.supportEmail}`, 8, false, 48, 22);

  push(`INVOICE: ${invoice.invoiceNumber}`, 13, true, 48, 16);
  push(`Invoice Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}   |   Order Ref: ${invoice.orderReference}   |   Payment: ${invoice.paymentStatus}`, 9, false, 48, 22);

  push("BILL TO / CUSTOMER", 9, true, 48, 13);
  push(`${invoice.customerName} | ${invoice.customerPhone} | ${invoice.customerEmail}`, 9, false, 48, 20);

  push("PICKUP BUS PARK", 9, true, 48, 13);
  push(`${invoice.busParkName} — ${invoice.busParkAddress}`, 9, false, 48, 22);

  push("ITEMS", 10, true, 48, 14);
  push("Product / Size / Colour                          Qty        Unit Price          Total", 8, true, 48, 14);
  push("----------------------------------------------------------------------------------------", 8, false, 48, 13);

  for (const item of invoice.items) {
    const label = `${item.productName} (${item.size}${item.colorway ? ` / ${item.colorway}` : ""})`.slice(0, 46).padEnd(48, " ");
    const qty = String(item.quantity).padStart(3, " ");
    const unit = formatAdminNgn(item.unitPrice).padStart(14, " ");
    const total = formatAdminNgn(item.lineTotal).padStart(14, " ");
    push(`${label} ${qty}   ${unit}   ${total}`, 8, false, 48, 13);
    if (y < 140) break;
  }

  y -= 8;
  push("----------------------------------------------------------------------------------------", 8, false, 48, 14);
  push(`Subtotal:         ${formatAdminNgn(invoice.subtotal)}`, 10, false, 360, 15);
  push(`Transport Charge: ${formatAdminNgn(invoice.transportCharge)}`, 10, false, 360, 15);
  push(`TOTAL:            ${formatAdminNgn(invoice.totalAmount)}`, 12, true, 360, 22);

  if (invoice.notes) {
    push(`Notes: ${invoice.notes.slice(0, 95)}`, 8, false, 48, 14);
  }

  push("Thank you for shopping with KANTO LUXURY WEARS.", 9, false, 48, 14);

  const streamOps = lines
    .map((l) => {
      const font = l.bold ? "/F2" : "/F1";
      return `BT ${font} ${l.size} Tf ${l.x ?? 48} ${l.y} Td (${escapePdfText(l.text)}) Tj ET`;
    })
    .join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamOps, "utf8")} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}
