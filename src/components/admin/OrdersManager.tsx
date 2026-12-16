"use client";

import React, { useEffect, useMemo, useState } from "react";
import { formatOrderStatus, ORDER_STATUSES } from "@/lib/orders";
import { formatAdminNgn } from "@/lib/currency";
import {
  AdminInvoiceRow,
  InvoicePreviewModal,
} from "@/components/admin/InvoicePreviewModal";

interface OrderRow {
  id: string;
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  busParkName: string | null;
  busParkAddress: string | null;
  busParkContact: string | null;
  busParkInstructions: string | null;
  transportCharge: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  dispatchDate: string | Date | null;
  transportCompany: string | null;
  waybillReference: string | null;
  collectedAt: string | Date | null;
  collectionConfirmedBy: string | null;
  collectionNote: string | null;
  createdAt: string | Date;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    colorway: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  invoices?: AdminInvoiceRow[];
  payments?: Array<{
    id: string;
    provider: string;
    reference: string;
    amount: number;
    currency: string;
    status: string;
    verifiedAt: string | Date | null;
    createdAt: string | Date;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    note: string | null;
    changedBy: string;
    createdAt: string | Date;
  }>;
}

export function OrdersManager({
  initialOrders,
  canManageInvoices = false,
  initialSearch = "",
}: {
  initialOrders: OrderRow[];
  canManageInvoices?: boolean;
  initialSearch?: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [refundPrompt, setRefundPrompt] = useState<{
    orderId: string;
    orderRef: string;
    restoreStock: boolean;
  } | null>(null);

  const [collectionPrompt, setCollectionPrompt] = useState<{
    orderId: string;
    orderRef: string;
    confirmed: boolean;
    note: string;
  } | null>(null);

  const [dispatchDateInput, setDispatchDateInput] = useState("");
  const [transportCompanyInput, setTransportCompanyInput] = useState("");
  const [waybillInput, setWaybillInput] = useState("");
  const [savingDispatch, setSavingDispatch] = useState(false);

  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<AdminInvoiceRow | null>(
    null
  );

  const selectedOrder = orders.find((o) => o.id === selectedId) ?? null;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const orderParam = new URLSearchParams(window.location.search).get("order");
    if (orderParam) {
      const matched = orders.find((o) => o.orderReference === orderParam);
      if (matched) setSelectedId(matched.id);
    }
  }, [orders]);

  useEffect(() => {
    if (!selectedOrder) return;
    setDispatchDateInput(
      selectedOrder.dispatchDate
        ? new Date(selectedOrder.dispatchDate).toISOString().slice(0, 10)
        : ""
    );
    setTransportCompanyInput(selectedOrder.transportCompany || "");
    setWaybillInput(selectedOrder.waybillReference || "");
  }, [selectedOrder?.id, selectedOrder?.dispatchDate, selectedOrder?.transportCompany, selectedOrder?.waybillReference]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderReference.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        (o.busParkName || "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const submitStatusUpdate = async (
    orderId: string,
    payload: {
      status?: string;
      restoreStock?: boolean;
      dispatchDate?: string | null;
      transportCompany?: string | null;
      waybillReference?: string | null;
      collectionConfirmed?: boolean;
      collectionNote?: string | null;
      note?: string;
    }
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { order?: OrderRow; error?: string };
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order! : o))
        );
      } else {
        alert(data.error || "Failed to update order");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = (order: OrderRow, status: string) => {
    if (status === "REFUNDED") {
      setRefundPrompt({
        orderId: order.id,
        orderRef: order.orderReference,
        restoreStock: false,
      });
      return;
    }
    if (status === "COLLECTED") {
      setCollectionPrompt({
        orderId: order.id,
        orderRef: order.orderReference,
        confirmed: false,
        note: "",
      });
      return;
    }
    submitStatusUpdate(order.id, { status, restoreStock: false });
  };

  const handleSaveDispatchDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingDispatch(true);
    try {
      await submitStatusUpdate(selectedOrder.id, {
        status: selectedOrder.status,
        dispatchDate: dispatchDateInput || null,
        transportCompany: transportCompanyInput || null,
        waybillReference: waybillInput || null,
        note: `Updated dispatch details${waybillInput ? ` (Waybill: ${waybillInput})` : ""}`,
      });
    } finally {
      setSavingDispatch(false);
    }
  };

  const handleGenerateInvoice = async (order: OrderRow) => {
    setGeneratingInvoice(true);
    try {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          isAttachedToOrder: true,
        }),
      });
      const data = (await res.json()) as {
        invoice?: AdminInvoiceRow;
        error?: string;
      };
      if (res.ok && data.invoice) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? { ...o, invoices: [data.invoice!, ...(o.invoices || [])] }
              : o
          )
        );
        setPreviewInvoice(data.invoice);
      } else {
        alert(data.error || "Failed to generate invoice.");
      }
    } finally {
      setGeneratingInvoice(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Order Management
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Confirm orders, dispatch to approved bus parks, record waybill references, confirm customer collection, and manage invoices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, customer, park..."
            className="border border-[#DCE1EA] bg-white px-3 py-2 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {formatOrderStatus(st)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Refund Confirmation Modal */}
      {refundPrompt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#181A1F] p-6 w-full max-w-md space-y-4">
            <p className="font-mono text-[10px] uppercase text-[#9E1B24]">
              Confirm Refund — {refundPrompt.orderRef}
            </p>
            <h2 className="font-display text-lg font-bold uppercase">
              Return Inspection Check
            </h2>
            <p className="text-xs text-[#525866]">
              By policy, refunds do not automatically restore inventory unless returned items have been physically received and approved.
            </p>
            <label className="flex items-start gap-2.5 border border-[#DCE1EA] p-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={refundPrompt.restoreStock}
                onChange={(e) =>
                  setRefundPrompt({
                    ...refundPrompt,
                    restoreStock: e.target.checked,
                  })
                }
                className="mt-0.5"
              />
              <span>
                Returned items have been received and approved — restore quantities to inventory
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRefundPrompt(null)}
                className="border border-[#DCE1EA] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const p = refundPrompt;
                  setRefundPrompt(null);
                  const targetOrder = orders.find((o) => o.id === p.orderId);
                  if (targetOrder?.paymentStatus === "PAID") {
                    setUpdatingId(p.orderId);
                    try {
                      const res = await fetch(
                        `/api/admin/orders/${p.orderId}/refund`,
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            restoreStock: p.restoreStock,
                          }),
                        }
                      );
                      const data = (await res.json()) as {
                        order?: OrderRow;
                        error?: string;
                      };
                      if (res.ok && data.order) {
                        setOrders((prev) =>
                          prev.map((o) => (o.id === p.orderId ? data.order! : o))
                        );
                      } else {
                        alert(data.error || "Failed to process Paystack refund");
                      }
                    } finally {
                      setUpdatingId(null);
                    }
                  } else {
                    submitStatusUpdate(p.orderId, {
                      status: "REFUNDED",
                      restoreStock: p.restoreStock,
                    });
                  }
                }}
                className="bg-[#9E1B24] px-5 py-2 font-mono text-xs uppercase text-white"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collection Confirmation Modal */}
      {collectionPrompt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#181A1F] p-6 w-full max-w-md space-y-4">
            <p className="font-mono text-[10px] uppercase text-[#9E1B24]">
              Confirm Pickup — {collectionPrompt.orderRef}
            </p>
            <h2 className="font-display text-lg font-bold uppercase">
              Customer Collection Confirmation
            </h2>
            <p className="text-xs text-[#525866]">
              An order must not be marked as Collected without verifying that the customer has collected the package from the bus park.
            </p>
            <label className="flex items-start gap-2.5 border border-[#DCE1EA] p-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={collectionPrompt.confirmed}
                onChange={(e) =>
                  setCollectionPrompt({
                    ...collectionPrompt,
                    confirmed: e.target.checked,
                  })
                }
                className="mt-0.5"
              />
              <span>
                I confirm the customer has collected this order from the designated bus park.
              </span>
            </label>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Collection Note / Recipient Verification (Optional)
              </label>
              <input
                type="text"
                value={collectionPrompt.note}
                onChange={(e) =>
                  setCollectionPrompt({
                    ...collectionPrompt,
                    note: e.target.value,
                  })
                }
                placeholder="e.g. Verified ID at park desk"
                className="w-full border border-[#DCE1EA] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCollectionPrompt(null)}
                className="border border-[#DCE1EA] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!collectionPrompt.confirmed}
                onClick={() => {
                  const p = collectionPrompt;
                  setCollectionPrompt(null);
                  submitStatusUpdate(p.orderId, {
                    status: "COLLECTED",
                    collectionConfirmed: true,
                    collectionNote: p.note,
                  });
                }}
                className="bg-[#181A1F] px-5 py-2 font-mono text-xs uppercase text-white hover:bg-[#9E1B24] disabled:opacity-40"
              >
                Confirm Collected
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#DCE1EA] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
              <tr>
                <th className="p-4">Reference &amp; Date</th>
                <th className="p-4">Customer &amp; Bus Park</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfilment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE1EA]">
              {filteredOrders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelectedId(o.id)}
                  className={`cursor-pointer hover:bg-[#F2F4F8] ${
                    selectedId === o.id ? "bg-[#F2F4F8]" : ""
                  }`}
                >
                  <td className="p-4">
                    <p className="font-mono font-bold">{o.orderReference}</p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {o.busParkName || `${o.city}, ${o.state}`}
                    </p>
                  </td>
                  <td className="p-4 font-mono font-semibold">
                    {formatAdminNgn(o.totalAmount)}
                  </td>
                  <td className="p-4 font-mono">{o.paymentStatus}</td>
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      disabled={updatingId === o.id}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value)}
                      className="border border-[#DCE1EA] bg-white px-2 py-1 font-mono text-[11px] uppercase"
                    >
                      {!ORDER_STATUSES.includes(o.status as (typeof ORDER_STATUSES)[number]) && (
                        <option value={o.status}>{formatOrderStatus(o.status)}</option>
                      )}
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {formatOrderStatus(st)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-5 border border-[#DCE1EA] bg-white p-6 h-fit">
          {selectedOrder ? (
            <div className="space-y-5 text-xs">
              <div className="border-b border-[#DCE1EA] pb-3 flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#525866]">
                    Order Details
                  </p>
                  <p className="font-mono text-base font-bold mt-1">
                    {selectedOrder.orderReference}
                  </p>
                  <p className="font-mono text-[10px] text-[#525866]">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="bg-[#181A1F] px-2.5 py-1 font-mono text-[10px] uppercase text-white">
                  {formatOrderStatus(selectedOrder.status)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#525866]">
                    Customer
                  </p>
                  <p className="mt-1 font-semibold">{selectedOrder.customerName}</p>
                  <p className="text-[#525866]">{selectedOrder.customerEmail}</p>
                  <p className="text-[#525866]">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#525866]">
                    Selected Bus Park
                  </p>
                  <p className="mt-1 font-semibold">
                    {selectedOrder.busParkName || "Not specified"}
                  </p>
                  <p className="text-[#525866]">
                    {selectedOrder.busParkAddress ||
                      `${selectedOrder.deliveryAddress} ${selectedOrder.city}, ${selectedOrder.state}`}
                  </p>
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866] mb-2">
                  Ordered Products
                </p>
                <ul className="space-y-1.5 border-y border-[#DCE1EA] py-2">
                  {selectedOrder.items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-2">
                      <span>
                        {i.productName} ({i.size} / {i.colorway} × {i.quantity})
                      </span>
                      <span className="font-mono font-semibold shrink-0">
                        {formatAdminNgn(i.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between text-[#525866]">
                    <span>Subtotal</span>
                    <span>{formatAdminNgn(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#525866]">
                    <span>Transport Charge</span>
                    <span>
                      {formatAdminNgn(
                        selectedOrder.transportCharge || selectedOrder.deliveryFee
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-xs pt-1 border-t border-[#DCE1EA]">
                    <span>Total ({selectedOrder.paymentStatus})</span>
                    <span>{formatAdminNgn(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Transactions */}
              <div className="border border-[#DCE1EA] p-3.5 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase text-[#525866]">
                  Payment Transactions
                </p>
                {selectedOrder.payments && selectedOrder.payments.length > 0 ? (
                  <ul className="space-y-1.5">
                    {selectedOrder.payments.map((pmt) => (
                      <li
                        key={pmt.id}
                        className="border border-[#DCE1EA] bg-[#F2F4F8]/50 px-2.5 py-2 text-[11px] space-y-0.5"
                      >
                        <div className="flex items-center justify-between font-mono">
                          <span className="font-semibold">{pmt.reference}</span>
                          <span className="px-1.5 py-0.5 text-[9px] uppercase bg-[#181A1F] text-white">
                            {pmt.status}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-[#525866]">
                          {pmt.provider} · {formatAdminNgn(pmt.amount)} ({pmt.currency}) ·{" "}
                          {pmt.verifiedAt
                            ? `Verified ${new Date(pmt.verifiedAt).toLocaleString()}`
                            : `Initiated ${new Date(pmt.createdAt).toLocaleString()}`}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-[#525866]">
                    No payment attempts recorded yet.
                  </p>
                )}
              </div>

              {/* Dispatch & Waybill Details */}
              <form
                onSubmit={handleSaveDispatchDetails}
                className="border border-[#DCE1EA] bg-[#F2F4F8] p-3.5 space-y-3"
              >
                <p className="font-mono text-[10px] font-bold uppercase text-[#181A1F]">
                  Dispatch &amp; Transport Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                      Dispatch Date
                    </label>
                    <input
                      type="date"
                      value={dispatchDateInput}
                      onChange={(e) => setDispatchDateInput(e.target.value)}
                      className="w-full border border-[#DCE1EA] bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                      Transport Company
                    </label>
                    <input
                      type="text"
                      value={transportCompanyInput}
                      onChange={(e) => setTransportCompanyInput(e.target.value)}
                      placeholder="e.g. GIG Logistics"
                      className="w-full border border-[#DCE1EA] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                      Waybill / Transport Receipt Ref
                    </label>
                    <input
                      type="text"
                      value={waybillInput}
                      onChange={(e) => setWaybillInput(e.target.value)}
                      placeholder="e.g. WB-902341"
                      className="w-full border border-[#DCE1EA] bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingDispatch}
                  className="bg-[#181A1F] px-3.5 py-1.5 font-mono text-[10px] uppercase text-white hover:bg-[#9E1B24] disabled:opacity-50"
                >
                  {savingDispatch ? "Saving..." : "Save Dispatch Details"}
                </button>
              </form>

              {/* Invoices Section */}
              {canManageInvoices && (
                <div className="border border-[#DCE1EA] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] font-bold uppercase text-[#525866]">
                      Order Invoices
                    </p>
                    <button
                      type="button"
                      disabled={generatingInvoice}
                      onClick={() => handleGenerateInvoice(selectedOrder)}
                      className="bg-[#181A1F] px-3 py-1 font-mono text-[10px] uppercase text-white hover:bg-[#9E1B24] disabled:opacity-50"
                    >
                      {generatingInvoice ? "Generating..." : "+ Generate Invoice"}
                    </button>
                  </div>
                  {selectedOrder.invoices && selectedOrder.invoices.length > 0 ? (
                    <ul className="space-y-1.5">
                      {selectedOrder.invoices.map((inv) => (
                        <li
                          key={inv.id}
                          className="flex items-center justify-between border border-[#DCE1EA] px-2.5 py-1.5"
                        >
                          <span className="font-mono font-semibold">
                            {inv.invoiceNumber}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewInvoice(inv)}
                              className="font-mono text-[10px] uppercase underline"
                            >
                              View/Print
                            </button>
                            <a
                              href={`/api/invoices/${inv.id}/pdf`}
                              className="font-mono text-[10px] uppercase text-[#9E1B24] underline"
                            >
                              PDF
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-[#525866]">
                      No invoices issued for this order yet.
                    </p>
                  )}
                </div>
              )}

              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866] mb-2">
                  Status History
                </p>
                <div className="space-y-2 border-l-2 border-[#181A1F] pl-3">
                  {selectedOrder.statusHistory.map((h) => (
                    <div key={h.id}>
                      <p className="font-mono font-semibold uppercase">
                        {formatOrderStatus(h.status)}
                      </p>
                      {h.note && <p className="text-[#525866]">{h.note}</p>}
                      <p className="font-mono text-[10px] text-[#71717A]">
                        {h.changedBy} · {new Date(h.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center py-12 font-mono text-xs text-[#525866]">
              Select an order row to inspect bus park pickup details, dispatch info, invoices, and status history.
            </p>
          )}
        </aside>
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
