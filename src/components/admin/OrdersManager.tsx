"use client";

import React, { useMemo, useState } from "react";
import { ORDER_STATUSES } from "@/lib/orders";
import { formatAdminNgn } from "@/lib/currency";

interface OrderRow {
  id: string;
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string | Date;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    colorway: string;
    quantity: number;
    lineTotal: number;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    note: string | null;
    changedBy: string;
    createdAt: string | Date;
  }>;
}

export function OrdersManager({ initialOrders }: { initialOrders: OrderRow[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [refundPrompt, setRefundPrompt] = useState<{
    orderId: string;
    orderRef: string;
    restoreStock: boolean;
  } | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedId) ?? null;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderReference.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const submitStatusUpdate = async (
    orderId: string,
    status: string,
    restoreStock = false
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, restoreStock }),
      });
      const data = (await res.json()) as { order?: OrderRow; error?: string };
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order! : o))
        );
      } else {
        alert(data.error || "Failed to update status");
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
    submitStatusUpdate(order.id, status, false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Order Management
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Process customer orders, update fulfillment statuses, and inspect audit history. Cancelling releases reserved stock; refunds only restore stock when returned items are received &amp; approved.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, customer, phone..."
            className="border border-[#E5E5E7] bg-white px-3 py-2 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#E5E5E7] bg-white px-3 py-2 font-mono text-xs uppercase"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Refund Confirmation Modal */}
      {refundPrompt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#0B0B0C] p-6 w-full max-w-md space-y-4">
            <p className="font-mono text-[10px] uppercase text-[#D90429]">
              Confirm Refund — {refundPrompt.orderRef}
            </p>
            <h2 className="font-display text-lg font-bold uppercase">
              Return Inspection Check
            </h2>
            <p className="text-xs text-[#52525B]">
              By policy, refunds do not automatically restore inventory unless returned items have been physically received and approved.
            </p>
            <label className="flex items-start gap-2.5 border border-[#E5E5E7] p-3 text-xs cursor-pointer">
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
                className="border border-[#E5E5E7] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = refundPrompt;
                  setRefundPrompt(null);
                  submitStatusUpdate(p.orderId, "REFUNDED", p.restoreStock);
                }}
                className="bg-[#D90429] px-5 py-2 font-mono text-xs uppercase text-white"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Reference &amp; Date</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {filteredOrders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelectedId(o.id)}
                  className={`cursor-pointer hover:bg-[#F5F5F6] ${
                    selectedId === o.id ? "bg-[#F5F5F6]" : ""
                  }`}
                >
                  <td className="p-4">
                    <p className="font-mono font-bold">{o.orderReference}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {o.customerPhone}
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
                      className="border border-[#E5E5E7] bg-white px-2 py-1 font-mono text-[11px] uppercase"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-4 border border-[#E5E5E7] bg-white p-6 h-fit">
          {selectedOrder ? (
            <div className="space-y-5 text-xs">
              <div className="border-b border-[#E5E5E7] pb-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Order Details
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {selectedOrder.orderReference}
                </p>
                <p className="font-mono text-[10px] text-[#52525B]">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Delivery
                </p>
                <p className="mt-1 font-semibold">{selectedOrder.customerName}</p>
                <p className="text-[#52525B]">{selectedOrder.customerEmail}</p>
                <p className="text-[#52525B]">{selectedOrder.customerPhone}</p>
                <p className="mt-1">
                  {selectedOrder.deliveryAddress}, {selectedOrder.city},{" "}
                  {selectedOrder.state}
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase text-[#52525B] mb-2">
                  Items
                </p>
                <ul className="space-y-1.5 border-y border-[#E5E5E7] py-2">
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
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase text-[#52525B] mb-2">
                  Status History
                </p>
                <div className="space-y-2 border-l-2 border-[#0B0B0C] pl-3">
                  {selectedOrder.statusHistory.map((h) => (
                    <div key={h.id}>
                      <p className="font-mono font-semibold uppercase">
                        {h.status.replace(/_/g, " ")}
                      </p>
                      {h.note && <p className="text-[#52525B]">{h.note}</p>}
                      <p className="font-mono text-[10px] text-[#71717A]">
                        {h.changedBy} · {new Date(h.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center py-12 font-mono text-xs text-[#52525B]">
              Select an order row to inspect items, delivery details, and status history.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
