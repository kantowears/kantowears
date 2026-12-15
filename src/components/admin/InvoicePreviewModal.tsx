"use client";

import React from "react";
import { BUSINESS_INFO } from "@/lib/business-info";
import { formatAdminNgn } from "@/lib/currency";
import { parseInvoiceItems } from "@/lib/invoices";

export interface AdminInvoiceRow {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderReference: string;
  invoiceDate: string | Date;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  busParkName: string;
  busParkAddress: string;
  itemsJson: string;
  subtotal: number;
  transportCharge: number;
  totalAmount: number;
  paymentStatus: string;
  isAttachedToOrder: boolean;
  generatedBy: string;
  notes: string | null;
  createdAt: string | Date;
}

export function InvoicePreviewModal({
  invoice,
  onClose,
}: {
  invoice: AdminInvoiceRow;
  onClose: () => void;
}) {
  const items = parseInvoiceItems(invoice.itemsJson);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
      <div className="bg-white border border-[#181A1F] w-full max-w-3xl my-8 print:border-0 print:my-0 print:max-w-none">
        {/* Action bar (hidden in print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1EA] bg-[#F2F4F8] px-6 py-3 print:hidden">
          <span className="font-mono text-xs font-bold uppercase">
            Invoice Preview — {invoice.invoiceNumber}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`/api/invoices/${invoice.id}/pdf`}
              className="border border-[#181A1F] bg-white px-3 py-1.5 font-mono text-[11px] uppercase hover:bg-[#181A1F] hover:text-white transition-colors"
            >
              Download PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#181A1F] px-3 py-1.5 font-mono text-[11px] uppercase text-white hover:bg-[#9E1B24] transition-colors"
            >
              Print Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-[#DCE1EA] bg-white px-3 py-1.5 font-mono text-[11px] uppercase hover:border-[#181A1F]"
            >
              Close ✕
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-10 space-y-6 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#181A1F] pb-6">
            <div>
              <img
                src="/images/kanto-logo.png"
                alt="KANTO LUXURY WEARS"
                className="h-8 w-auto bg-[#181A1F] p-1.5"
              />
              <p className="mt-3 font-display text-lg font-extrabold uppercase">
                {BUSINESS_INFO.legalName}
              </p>
              <p className="text-[#525866]">{BUSINESS_INFO.tagline}</p>
              <p className="text-[#525866] mt-1">{BUSINESS_INFO.address}</p>
              <p className="font-mono text-[11px] text-[#525866]">
                {BUSINESS_INFO.supportPhone} · {BUSINESS_INFO.supportEmail}
              </p>
            </div>

            <div className="text-left sm:text-right font-mono space-y-1">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#9E1B24] font-bold">
                OFFICIAL INVOICE
              </p>
              <p className="text-lg font-bold">{invoice.invoiceNumber}</p>
              <p className="text-[11px] text-[#525866]">
                Invoice Date:{" "}
                {new Date(invoice.invoiceDate).toLocaleDateString()}
              </p>
              <p className="text-[11px] text-[#525866]">
                Order Ref: {invoice.orderReference}
              </p>
              <p className="text-[11px] font-semibold">
                Payment Status: {invoice.paymentStatus}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#DCE1EA] pb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Customer Details
              </p>
              <p className="mt-1.5 font-semibold text-sm">
                {invoice.customerName}
              </p>
              <p className="text-[#525866]">{invoice.customerPhone}</p>
              <p className="text-[#525866]">{invoice.customerEmail}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Pickup Bus Park
              </p>
              <p className="mt-1.5 font-semibold text-sm">
                {invoice.busParkName}
              </p>
              <p className="text-[#525866]">{invoice.busParkAddress}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#181A1F] font-mono text-[10px] uppercase text-[#525866]">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 px-3">Size / Colour</th>
                  <th className="py-2 px-3 text-right">Qty</th>
                  <th className="py-2 px-3 text-right">Unit Price</th>
                  <th className="py-2 pl-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1EA]">
                {items.map((item, idx) => (
                  <tr key={`${item.productName}-${idx}`}>
                    <td className="py-3 pr-3 font-medium">{item.productName}</td>
                    <td className="py-3 px-3 text-[#525866]">
                      {item.size}
                      {item.colorway ? ` / ${item.colorway}` : ""}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {formatAdminNgn(item.unitPrice)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono font-semibold">
                      {formatAdminNgn(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-end border-t border-[#181A1F] pt-4 space-y-1.5 font-mono">
            <div className="flex justify-between w-full max-w-xs text-[#525866]">
              <span>Subtotal</span>
              <span>{formatAdminNgn(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between w-full max-w-xs text-[#525866]">
              <span>Transport Charge</span>
              <span>{formatAdminNgn(invoice.transportCharge)}</span>
            </div>
            <div className="flex justify-between w-full max-w-xs text-sm font-bold border-t border-[#DCE1EA] pt-2">
              <span>Total Amount</span>
              <span>{formatAdminNgn(invoice.totalAmount)}</span>
            </div>
          </div>

          {invoice.notes && (
            <div className="border border-[#DCE1EA] bg-[#F2F4F8] p-3 text-[11px] text-[#525866]">
              <span className="font-mono uppercase font-semibold text-[#181A1F]">
                Notes:{" "}
              </span>
              {invoice.notes}
            </div>
          )}

          <div className="border-t border-[#DCE1EA] pt-4 flex flex-wrap justify-between gap-2 font-mono text-[10px] text-[#71717A]">
            <span>Generated by: {invoice.generatedBy}</span>
            <span>Thank you for choosing KANTO LUXURY WEARS.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
