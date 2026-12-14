"use client";

import React, { useMemo, useState } from "react";
import { formatAdminNgn } from "@/lib/currency";

interface OrderData {
  id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string | Date;
  items: Array<{
    productId: string | null;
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
  inventoryValue: number;
}

export function AnalyticsView({
  orders,
  products,
}: {
  orders: OrderData[];
  products: ProductPerf[];
}) {
  const [range, setRange] = useState<"ALL" | "7D" | "30D" | "TODAY" | "CUSTOM">("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Fixed period snapshots (Daily / Weekly / Monthly)
  const periodTotals = useMemo(() => {
    const now = Date.now();
    const todayStr = new Date().toDateString();
    const paidAll = orders.filter(
      (o) =>
        o.paymentStatus === "PAID" &&
        o.status !== "CANCELLED" &&
        o.status !== "REFUNDED"
    );
    const daily = paidAll
      .filter((o) => new Date(o.createdAt).toDateString() === todayStr)
      .reduce((s, o) => s + o.totalAmount, 0);
    const weekly = paidAll
      .filter((o) => now - new Date(o.createdAt).getTime() <= 7 * 86400000)
      .reduce((s, o) => s + o.totalAmount, 0);
    const monthly = paidAll
      .filter((o) => now - new Date(o.createdAt).getTime() <= 30 * 86400000)
      .reduce((s, o) => s + o.totalAmount, 0);
    return { daily, weekly, monthly };
  }, [orders]);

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
      if (range === "CUSTOM") {
        if (startDate && t < new Date(startDate).setHours(0, 0, 0, 0)) return false;
        if (endDate && t > new Date(endDate).setHours(23, 59, 59, 999)) return false;
        return true;
      }
      return true;
    });
  }, [orders, range, startDate, endDate]);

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

  const cancelledOrRefunded = useMemo(
    () =>
      filteredOrders.filter(
        (o) => o.status === "CANCELLED" || o.status === "REFUNDED"
      ),
    [filteredOrders]
  );

  const totalRevenue = verifiedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const excludedAmount = cancelledOrRefunded.reduce(
    (s, o) => s + o.totalAmount,
    0
  );
  const aov = verifiedOrders.length > 0 ? totalRevenue / verifiedOrders.length : 0;

  const totalInventoryValue = useMemo(
    () => products.reduce((s, p) => s + p.inventoryValue, 0),
    [products]
  );
  const totalInventoryUnits = useMemo(
    () => products.reduce((s, p) => s + p.totalStock, 0),
    [products]
  );

  const productSalesMap = useMemo(() => {
    const map = new Map<string, { name: string; units: number; revenue: number }>();
    for (const o of verifiedOrders) {
      for (const item of o.items) {
        const key = item.productId || item.productName;
        const cur = map.get(key) || {
          name: item.productName,
          units: 0,
          revenue: 0,
        };
        cur.units += item.quantity;
        cur.revenue += item.lineTotal;
        map.set(key, cur);
      }
    }
    return map;
  }, [verifiedOrders]);

  const bestSellers = Array.from(productSalesMap.values()).sort(
    (a, b) => b.units - a.units
  );

  const productPerformance = products
    .map((p) => ({
      ...p,
      unitsSold: productSalesMap.get(p.id)?.units ?? 0,
      revenue: productSalesMap.get(p.id)?.revenue ?? 0,
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold);

  const slowMovers = [...productPerformance].sort(
    (a, b) => a.unitsSold - b.unitsSold
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Sales &amp; Analytics
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Verified revenue metrics excluding cancelled and refunded orders, plus live inventory valuation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
          {(["TODAY", "7D", "30D", "ALL", "CUSTOM"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 border ${
                range === r
                  ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
                  : "border-[#E5E5E7] bg-white text-[#0B0B0C]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {range === "CUSTOM" && (
        <div className="border border-[#E5E5E7] bg-white p-4 flex flex-wrap items-center gap-4 text-xs">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-[#E5E5E7] px-3 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-[#E5E5E7] px-3 py-1.5 font-mono text-xs"
            />
          </div>
        </div>
      )}

      {/* Period Revenue Benchmarks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Daily Revenue (Today)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {formatAdminNgn(periodTotals.daily)}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Weekly Revenue (7 Days)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {formatAdminNgn(periodTotals.weekly)}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Monthly Revenue (30 Days)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {formatAdminNgn(periodTotals.monthly)}
          </p>
        </div>
      </div>

      {/* Filtered KPIs + Inventory Valuation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Filtered Net Revenue
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {formatAdminNgn(totalRevenue)}
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#52525B]">
            Excludes {formatAdminNgn(excludedAmount)} cancelled/refunded
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Total Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {filteredOrders.length}
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#52525B]">
            {verifiedOrders.length} paid · {cancelledOrRefunded.length} voided
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Average Order Value
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">{formatAdminNgn(aov)}</p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Units Sold
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {bestSellers.reduce((s, b) => s + b.units, 0)}
          </p>
        </div>
        <div className="border border-[#0B0B0C] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#D90429]">
            Current Inventory Value
          </p>
          <p className="mt-2 font-mono text-2xl font-bold">
            {formatAdminNgn(totalInventoryValue)}
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#52525B]">
            {totalInventoryUnits} total units
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E5E5E7] bg-white p-6">
          <h2 className="font-display text-base font-bold uppercase mb-4">
            Best-Selling Products
          </h2>
          {bestSellers.length === 0 ? (
            <p className="text-xs text-[#52525B]">No verified sales in this period.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {bestSellers.slice(0, 8).map((p, idx) => (
                <div
                  key={`${p.name}-${idx}`}
                  className="flex items-center justify-between border-b border-[#F5F5F6] pb-2"
                >
                  <span className="font-semibold">
                    {idx + 1}. {p.name}
                  </span>
                  <span className="font-mono text-[#52525B]">
                    {p.units} units · ${p.revenue.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#E5E5E7] bg-white p-6">
          <h2 className="font-display text-base font-bold uppercase mb-4">
            Least-Selling Products
          </h2>
          <div className="space-y-3 text-xs">
            {slowMovers.slice(0, 8).map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between border-b border-[#F5F5F6] pb-2"
              >
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="font-mono text-[10px] text-[#52525B]">{p.sku}</p>
                </div>
                <span className="font-mono text-[#52525B]">
                  {p.unitsSold} sold · {p.totalStock} in stock
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Sales Performance Table */}
      <div className="border border-[#E5E5E7] bg-white p-6">
        <h2 className="font-display text-base font-bold uppercase mb-4">
          Product Sales &amp; Stock Performance
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">SKU</th>
                <th className="py-2 pr-4">Units Sold</th>
                <th className="py-2 pr-4">Revenue</th>
                <th className="py-2 pr-4">Remaining Stock</th>
                <th className="py-2">Stock Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F6]">
              {productPerformance.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-semibold">{p.name}</td>
                  <td className="py-3 pr-4 font-mono text-[#52525B]">{p.sku}</td>
                  <td className="py-3 pr-4 font-mono">{p.unitsSold}</td>
                  <td className="py-3 pr-4 font-mono">${p.revenue.toFixed(2)}</td>
                  <td className="py-3 pr-4 font-mono">{p.totalStock}</td>
                  <td className="py-3 font-mono">${p.inventoryValue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
