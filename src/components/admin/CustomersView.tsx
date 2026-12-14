"use client";

import React, { useMemo, useState } from "react";

export interface CustomerRecord {
  email: string;
  name: string;
  phone: string;
  deliveryAddress: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  orders: Array<{
    id: string;
    orderReference: string;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    itemCount: number;
  }>;
}

export function CustomersView({ customers }: { customers: CustomerRecord[] }) {
  const [search, setSearch] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.deliveryAddress.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selectedCustomer =
    filtered.find((c) => c.email === selectedEmail) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Customer Directory
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Search guest checkout records, delivery addresses, and previous orders.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone, address..."
          className="w-full sm:w-72 border border-[#E5E5E7] bg-white px-3 py-2 text-xs"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Delivery Address</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {filtered.map((c) => (
                <tr
                  key={c.email}
                  onClick={() => setSelectedEmail(c.email)}
                  className={`cursor-pointer hover:bg-[#F5F5F6] ${
                    selectedEmail === c.email ? "bg-[#F5F5F6]" : ""
                  }`}
                >
                  <td className="p-4">
                    <p className="font-semibold">{c.name}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {c.email}
                    </p>
                  </td>
                  <td className="p-4 font-mono">{c.phone}</td>
                  <td className="p-4 max-w-xs truncate">{c.deliveryAddress}</td>
                  <td className="p-4 font-mono">{c.orderCount}</td>
                  <td className="p-4 font-mono font-semibold">
                    ${c.totalSpent.toFixed(2)}
                  </td>
                  <td className="p-4 font-mono text-[#52525B]">
                    {new Date(c.lastOrderDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-4 border border-[#E5E5E7] bg-white p-6 h-fit">
          {selectedCustomer ? (
            <div className="space-y-4 text-xs">
              <div className="border-b border-[#E5E5E7] pb-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Customer Profile
                </p>
                <h2 className="font-display text-lg font-bold uppercase mt-1">
                  {selectedCustomer.name}
                </h2>
                <p className="font-mono text-[11px] text-[#52525B]">
                  {selectedCustomer.email}
                </p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  {selectedCustomer.phone}
                </p>
                <p className="mt-2 text-[#0B0B0C]">
                  {selectedCustomer.deliveryAddress}
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase text-[#52525B] mb-2">
                  Previous Orders ({selectedCustomer.orders.length})
                </p>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {selectedCustomer.orders.map((o) => (
                    <div
                      key={o.id}
                      className="border border-[#E5E5E7] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono font-bold">
                        <span>{o.orderReference}</span>
                        <span>${o.totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#52525B]">
                        <span>{o.status.replace(/_/g, " ")}</span>
                        <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center py-12 font-mono text-xs text-[#52525B]">
              Select a customer row to view their delivery address and previous orders.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
