"use client";

import React, { useState } from "react";
import { ORDER_STATUSES } from "@/lib/orders";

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

  const selectedOrder = orders.find((o) => o.id === selectedId) ?? null;

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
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

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Order Management
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Process customer orders, update fulfillment statuses, and inspect status history. Cancelling or refunding automatically restores inventory.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Reference</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {orders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelectedId(o.id)}
                  className={`cursor-pointer hover:bg-[#F5F5F6] ${
                    selectedId === o.id ? "bg-[#F5F5F6]" : ""
                  }`}
                >
                  <td className="p-4 font-mono font-bold">{o.orderReference}</td>
                  <td className="p-4">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {o.customerPhone}
                    </p>
                  </td>
                  <td className="p-4 font-mono font-semibold">
                    ${o.totalAmount.toFixed(2)}
                  </td>
                  <td className="p-4 font-mono">{o.paymentStatus}</td>
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      disabled={updatingId === o.id}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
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
                    <li key={i.id} className="flex justify-between">
                      <span>
                        {i.productName} ({i.size} × {i.quantity})
                      </span>
                      <span className="font-mono font-semibold">
                        ${i.lineTotal.toFixed(2)}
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
