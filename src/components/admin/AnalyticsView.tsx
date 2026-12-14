"use client";

import React, { useMemo, useState } from "react";

interface OrderData {
  id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string | Date;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    lineTotal: number;
  }>;
}

interface ProductPerf {
  id: string;
  name: string;
  sku: string;
  totalStock: number;
}

export function AnalyticsView({
  orders,
  products,
}: {
  orders: OrderData[];
  products: ProductPerf[];
}) {
  const [range, setRange] = useState<"ALL" | "7D" | "30D" | "TODAY">("ALL");

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((o) => {
      if (range === "ALL") return true;
      const t = new Date(o.createdAt).getTime();
      if (range === "TODAY") {
        return new Date(o.createdAt).toDateString() === new Date().toDateString();
      }
      if (range === "7D") return now - t <= 7 * 86400000;
      if (range === "30D") return now - t <= 30 * 86400000;
      return true;
    });
  }, [orders, range]);

  const verifiedOrders = useMemo(
    () =>
      filteredOrders.filter(
        (o) =>
          o.paymentStatus === "PAID" &&
          o.status !== "CANCELLED" &&
          o.status !== "REFUNDED"
      ),
    [filteredOrders]
  );

  const totalRevenue = verifiedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const aov = verifiedOrders.length > 0 ? totalRevenue / verifiedOrders.length : 0;

  const productSalesMap = useMemo(() => {
    const map = new Map<string, { name: string; units: number; revenue: number }>();
    for (const o of verifiedOrders) {
      for (const item of o.items) {
        const cur = map.get(item.productId) || {
          name: item.productName,
          units: 0,
          revenue: 0,
        };
        cur.units += item.quantity;
        cur.revenue += item.lineTotal;
        map.set(item.productId, cur);
      }
    }
    return map;
  }, [verifiedOrders]);

  const bestSellers = Array.from(productSalesMap.values()).sort(
    (a, b) => b.units - a.units
  );

  const slowMovers = products
    .map((p) => ({
      ...p,
      unitsSold: productSalesMap.get(p.id)?.units ?? 0,
    }))
    .sort((a, b) => a.unitsSold - b.unitsSold);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Sales & Analytics
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Verified revenue metrics excluding cancelled and refunded orders.
          </p>
        </div>

        <div className="flex gap-2 font-mono text-xs uppercase">
          {(["TODAY", "7D", "30D", "ALL"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-4 py-2 border ${
                range === r
                  ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
                  : "border-[#E5E5E7] bg-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Verified Revenue
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">
            ${totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Verified Orders
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">
            {verifiedOrders.length}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Average Order Value
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">${aov.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E5E5E7] bg-white p-6">
          <h2 className="font-display text-base font-bold uppercase mb-4">
            Best-Selling Products
          </h2>
          {bestSellers.length === 0 ? (
            <p className="text-xs text-[#52525B]">No verified sales in this range.</p>
          ) : (
            <ul className="divide-y divide-[#E5E5E7] text-xs">
              {bestSellers.slice(0, 6).map((b) => (
                <li key={b.name} className="py-2.5 flex justify-between">
                  <span className="font-semibold">{b.name}</span>
                  <span className="font-mono">
                    {b.units} units · ${b.revenue.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-[#E5E5E7] bg-white p-6">
          <h2 className="font-display text-base font-bold uppercase mb-4">
            Slow-Moving & Inventory Performance
          </h2>
          <ul className="divide-y divide-[#E5E5E7] text-xs">
            {slowMovers.slice(0, 6).map((p) => (
              <li key={p.id} className="py-2.5 flex justify-between">
                <span>
                  <span className="font-semibold">{p.name}</span>{" "}
                  <span className="font-mono text-[10px] text-[#52525B]">
                    ({p.sku})
                  </span>
                </span>
                <span className="font-mono">
                  {p.unitsSold} sold · {p.totalStock} in stock
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
