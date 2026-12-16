"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { formatAdminNgn } from "@/lib/currency";
import { formatOrderStatus } from "@/lib/orders";

export interface AdminPaymentRow {
  id: string;
  orderId: string;
  provider: string;
  reference: string;
  amount: number;
  gatewayFee: number;
  netAmount: number;
  currency: string;
  status: string;
  verifiedAt: string | Date | null;
  createdAt: string | Date;
  order: {
    id: string;
    orderReference: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    status: string;
    paymentStatus: string;
  };
}

export interface UnpaidOrderRow {
  id: string;
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  createdAt: string | Date;
}

const PAYMENT_STATUS_FILTERS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "SUCCEEDED", label: "Successful" },
  { key: "FAILED", label: "Failed" },
  { key: "ABANDONED", label: "Abandoned" },
  { key: "REFUNDED", label: "Refunded" },
] as const;

export function PaymentsManager({
  transactions,
  unpaidOrders,
}: {
  transactions: AdminPaymentRow[];
  unpaidOrders: UnpaidOrderRow[];
}) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (statusFilter !== "ALL" && tx.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tx.reference.toLowerCase().includes(q) ||
        tx.order.orderReference.toLowerCase().includes(q) ||
        tx.order.customerName.toLowerCase().includes(q) ||
        tx.order.customerEmail.toLowerCase().includes(q) ||
        tx.order.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [transactions, statusFilter, search]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCE1EA] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Payment Records
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Monitor Paystack transactions, verification status, currency, and unpaid orders.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ref, payment ref, customer..."
          className="border border-[#DCE1EA] px-3 py-2 text-xs w-full sm:w-72"
        />
      </div>

      {/* Payment Status Filters */}
      <div className="flex flex-wrap gap-2">
        {PAYMENT_STATUS_FILTERS.map((f) => {
          const count =
            f.key === "ALL"
              ? transactions.length
              : transactions.filter((t) => t.status === f.key).length;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase border transition-colors ${
                statusFilter === f.key
                  ? "border-[#181A1F] bg-[#181A1F] text-white"
                  : "border-[#DCE1EA] bg-white text-[#525866] hover:border-[#181A1F]"
              }`}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Phone</th>
              <th className="p-3.5">Payment Ref</th>
              <th className="p-3.5">Provider</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Currency</th>
              <th className="p-3.5">Payment Status</th>
              <th className="p-3.5">Payment Date</th>
              <th className="p-3.5">Order Status</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="p-8 text-center font-mono text-xs text-[#525866]"
                >
                  No payment transactions match the selected filter.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#F2F4F8]/50">
                  <td className="p-3.5 font-mono font-bold">
                    {tx.order.orderReference}
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{tx.order.customerName}</p>
                    <p className="text-[11px] text-[#525866]">
                      {tx.order.customerEmail}
                    </p>
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">
                    {tx.order.customerPhone}
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">{tx.reference}</td>
                  <td className="p-3.5 font-mono text-[11px] uppercase">
                    {tx.provider}
                  </td>
                  <td className="p-3.5 font-mono font-semibold">
                    {formatAdminNgn(tx.amount)}
                  </td>
                  <td className="p-3.5 font-mono text-[11px] uppercase">
                    {tx.currency}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                        tx.status === "SUCCEEDED"
                          ? "bg-[#181A1F] text-white"
                          : tx.status === "FAILED" ||
                            tx.status === "ABANDONED"
                          ? "bg-[#9E1B24] text-white"
                          : tx.status === "REFUNDED"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-[#F2F4F8] text-[#181A1F]"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[11px] text-[#525866]">
                    {tx.verifiedAt
                      ? new Date(tx.verifiedAt).toLocaleString()
                      : new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">
                    {formatOrderStatus(tx.order.status)}
                  </td>
                  <td className="p-3.5">
                    <Link
                      href={`/admin/orders?order=${encodeURIComponent(
                        tx.order.orderReference
                      )}`}
                      className="font-mono text-[10px] uppercase underline hover:text-[#9E1B24]"
                    >
                      Inspect →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {unpaidOrders.length > 0 && (
        <div className="border border-[#9E1B24] bg-white p-6">
          <h2 className="font-display text-base font-bold uppercase text-[#9E1B24] mb-3">
            Unpaid / Pending Orders ({unpaidOrders.length})
          </h2>
          <ul className="divide-y divide-[#DCE1EA] text-xs">
            {unpaidOrders.map((o) => (
              <li
                key={o.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-mono font-semibold">
                  {o.orderReference} — {o.customerName} ({o.customerEmail} ·{" "}
                  {o.customerPhone})
                </span>
                <div className="flex items-center gap-3 font-mono">
                  <span>
                    {formatAdminNgn(o.totalAmount)} · {o.paymentStatus}
                  </span>
                  <Link
                    href={`/admin/orders?order=${encodeURIComponent(
                      o.orderReference
                    )}`}
                    className="text-[10px] uppercase underline text-[#9E1B24]"
                  >
                    Open Order
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
