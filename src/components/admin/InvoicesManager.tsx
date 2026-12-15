"use client";

import React, { useMemo, useState } from "react";
import { formatAdminNgn } from "@/lib/currency";
import {
  AdminInvoiceRow,
  InvoicePreviewModal,
} from "@/components/admin/InvoicePreviewModal";

interface OrderOption {
  id: string;
  orderReference: string;
  customerName: string;
  totalAmount: number;
  createdAt: string | Date;
}

export function InvoicesManager({
  initialInvoices,
  orders,
}: {
  initialInvoices: AdminInvoiceRow[];
  orders: OrderOption[];
}) {
  const [invoices, setInvoices] = useState<AdminInvoiceRow[]>(initialInvoices);
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id || "");
  const [notes, setNotes] = useState("");
  const [attachToOrder, setAttachToOrder] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<AdminInvoiceRow | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.orderReference.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerEmail.toLowerCase().includes(q) ||
        inv.busParkName.toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    setGenerating(true);

    try {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrderId,
          isAttachedToOrder: attachToOrder,
          notes,
        }),
      });
      const data = (await res.json()) as {
        invoice?: AdminInvoiceRow;
        error?: string;
      };
      if (res.ok && data.invoice) {
        setInvoices((prev) => [data.invoice!, ...prev]);
        setNotes("");
        setPreviewInvoice(data.invoice);
      } else {
        alert(data.error || "Failed to generate invoice.");
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleAttach = async (inv: AdminInvoiceRow) => {
    const res = await fetch(`/api/admin/invoices/${inv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAttachedToOrder: !inv.isAttachedToOrder }),
    });
    const data = (await res.json()) as {
      invoice?: AdminInvoiceRow;
      error?: string;
    };
    if (res.ok && data.invoice) {
      setInvoices((prev) =>
        prev.map((item) => (item.id === inv.id ? data.invoice! : item))
      );
    } else {
      alert(data.error || "Failed to update invoice.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Invoices
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Generate, view, print, download PDF, and attach official invoices to customer orders.
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice #, order ref, customer..."
          className="w-full sm:w-72 border border-[#DCE1EA] bg-white px-3 py-2 text-xs"
        />
      </div>

      {/* Generate Invoice Form */}
      <form
        onSubmit={handleGenerate}
        className="border border-[#DCE1EA] bg-white p-5 space-y-4"
      >
        <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
          Generate New Invoice from Order
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs">
          <div className="md:col-span-5">
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Select Order *
            </label>
            <select
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="w-full border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs"
              required
            >
              {orders.length === 0 ? (
                <option value="">No orders available</option>
              ) : (
                orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.orderReference} — {o.customerName} ({formatAdminNgn(o.totalAmount)})
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="md:col-span-4">
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Invoice Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid via transfer, dispatch priority"
              className="w-full border border-[#DCE1EA] px-3 py-2"
            />
          </div>
          <div className="md:col-span-3 flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={attachToOrder}
                onChange={(e) => setAttachToOrder(e.target.checked)}
              />
              <span className="font-mono text-[10px] uppercase">
                Attach to Customer Order
              </span>
            </label>
            <button
              type="submit"
              disabled={generating || !selectedOrderId}
              className="bg-[#181A1F] px-4 py-2 font-mono text-xs uppercase text-white hover:bg-[#9E1B24] disabled:opacity-50"
            >
              {generating ? "Generating..." : "Generate Invoice"}
            </button>
          </div>
        </div>
      </form>

      {/* Invoice History Table */}
      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">Invoice # &amp; Date</th>
              <th className="p-4">Order Ref</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Bus Park</th>
              <th className="p-4">Total</th>
              <th className="p-4">Customer Access</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="p-8 text-center font-mono text-xs text-[#525866]"
                >
                  No invoices generated yet.
                </td>
              </tr>
            ) : (
              filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#F2F4F8]/60">
                  <td className="p-4">
                    <p className="font-mono font-bold">{inv.invoiceNumber}</p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {new Date(inv.invoiceDate).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="p-4 font-mono">{inv.orderReference}</td>
                  <td className="p-4">
                    <p className="font-semibold">{inv.customerName}</p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {inv.customerPhone}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{inv.busParkName}</p>
                  </td>
                  <td className="p-4 font-mono font-semibold">
                    {formatAdminNgn(inv.totalAmount)}
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleToggleAttach(inv)}
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                        inv.isAttachedToOrder
                          ? "bg-[#181A1F] text-white border-[#181A1F]"
                          : "bg-white text-[#525866] border-[#DCE1EA]"
                      }`}
                    >
                      {inv.isAttachedToOrder ? "Attached" : "Internal Only"}
                    </button>
                  </td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setPreviewInvoice(inv)}
                      className="border border-[#181A1F] px-2.5 py-1 font-mono text-[10px] uppercase hover:bg-[#181A1F] hover:text-white"
                    >
                      View / Print
                    </button>
                    <a
                      href={`/api/invoices/${inv.id}/pdf`}
                      className="inline-block border border-[#DCE1EA] px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#181A1F]"
                    >
                      PDF ↓
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {previewInvoice && (
        <InvoicePreviewModal
          invoice={previewInvoice}
          onClose={() => setPreviewInvoice(null)}
        />
      )}
    </div>
  );
}
