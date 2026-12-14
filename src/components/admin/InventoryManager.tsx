"use client";

import React, { useMemo, useState } from "react";

interface VariationRow {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  product: { id: string; name: string; sku: string };
}

interface AdjustmentRow {
  id: string;
  productName: string;
  variationLabel: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  adjustmentType: string;
  reason: string;
  userName: string;
  userEmail: string;
  createdAt: string | Date;
}

interface InventorySummary {
  totalUnits: number;
  inStockProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

export function InventoryManager({
  initialVariations,
  initialAdjustments,
  summary,
  currentUserName,
  currentUserEmail,
  defaultThreshold,
}: {
  initialVariations: VariationRow[];
  initialAdjustments: AdjustmentRow[];
  summary: InventorySummary;
  currentUserName: string;
  currentUserEmail: string;
  defaultThreshold: number;
}) {
  const [variations, setVariations] = useState(initialVariations);
  const [adjustments, setAdjustments] = useState(initialAdjustments);
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");
  const [search, setSearch] = useState("");
  const [activeVar, setActiveVar] = useState<VariationRow | null>(null);
  const [adjType, setAdjType] = useState<"ADD" | "REDUCE" | "CORRECTION">("ADD");
  const [adjQty, setAdjQty] = useState("1");
  const [adjReason, setAdjReason] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variations.filter((v) => {
      const threshold = v.lowStockThreshold || defaultThreshold;
      if (filter === "OUT" && v.stock !== 0) return false;
      if (filter === "LOW" && !(v.stock > 0 && v.stock <= threshold)) return false;
      if (!q) return true;
      return (
        v.product.name.toLowerCase().includes(q) ||
        v.sku.toLowerCase().includes(q) ||
        v.color.toLowerCase().includes(q) ||
        v.size.toLowerCase().includes(q)
      );
    });
  }, [variations, filter, search, defaultThreshold]);

  const totalUnitsLive = useMemo(
    () => variations.reduce((s, v) => s + v.stock, 0),
    [variations]
  );

  const openAdjustModal = (v: VariationRow) => {
    setActiveVar(v);
    setAdjType("ADD");
    setAdjQty("1");
    setAdjReason("");
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVar) return;
    setSaving(true);
    try {
      const qtyNum = Math.max(0, Math.floor(Number(adjQty) || 0));
      const payload =
        adjType === "CORRECTION"
          ? {
              adjustmentType: "CORRECTION",
              stock: qtyNum,
              reason: adjReason.trim() || "Manual inventory count correction",
            }
          : {
              adjustmentType: adjType,
              quantity: qtyNum,
              reason:
                adjReason.trim() ||
                (adjType === "ADD" ? "Stock replenishment" : "Manual stock reduction"),
            };

      const res = await fetch(`/api/admin/inventory/${activeVar.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        variation?: { stock: number };
        error?: string;
      };
      if (!res.ok || !data.variation) {
        alert(data.error || "Failed to adjust stock");
        return;
      }

      const prevStock = activeVar.stock;
      const newStock = data.variation.stock;
      setVariations((prev) =>
        prev.map((v) => (v.id === activeVar.id ? { ...v, stock: newStock } : v))
      );
      setAdjustments((prev) => [
        {
          id: `local-${Date.now()}`,
          productName: activeVar.product.name,
          variationLabel: `${activeVar.size} / ${activeVar.color} (${activeVar.sku})`,
          previousQuantity: prevStock,
          newQuantity: newStock,
          delta: newStock - prevStock,
          adjustmentType: adjType,
          reason: payload.reason,
          userName: currentUserName,
          userEmail: currentUserEmail,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setActiveVar(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Inventory Management
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Independent variation tracking by Size × Colour. Low-stock threshold: {defaultThreshold} units.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 font-mono text-xs uppercase">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, colour, SKU..."
            className="border border-[#E5E5E7] bg-white px-3 py-2 text-xs normal-case"
          />
          {(["ALL", "LOW", "OUT"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 border ${
                filter === tab
                  ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
                  : "border-[#E5E5E7] bg-white text-[#0B0B0C]"
              }`}
            >
              {tab === "ALL" ? "All SKUs" : tab === "LOW" ? "Low Stock" : "Out of Stock"}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[#E5E5E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Total Stock Units
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold">{totalUnitsLive}</p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Products In Stock
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold">
            {summary.inStockProducts}
          </p>
        </div>
        <div className="border border-[#0B0B0C] bg-white p-4">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Low-Stock Products
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold">
            {summary.lowStockProducts}
          </p>
        </div>
        <div className="border border-[#D90429] bg-white p-4">
          <p className="font-mono text-[10px] uppercase text-[#D90429]">
            Out-of-Stock Products
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#D90429]">
            {summary.outOfStockProducts}
          </p>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {activeVar && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white border border-[#0B0B0C] p-6 w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E7] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#D90429]">
                  Stock Adjustment
                </p>
                <h2 className="font-display text-lg font-bold uppercase">
                  {activeVar.product.name}
                </h2>
                <p className="font-mono text-[11px] text-[#52525B]">
                  Size {activeVar.size} · {activeVar.color} · Current: {activeVar.stock} units
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVar(null)}
                className="font-mono text-xs uppercase text-[#52525B]"
              >
                Close
              </button>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Adjustment Type
              </label>
              <select
                value={adjType}
                onChange={(e) => {
                  const next = e.target.value as "ADD" | "REDUCE" | "CORRECTION";
                  setAdjType(next);
                  setAdjQty(next === "CORRECTION" ? String(activeVar.stock) : "1");
                }}
                className="w-full border border-[#E5E5E7] px-3 py-2 text-xs font-mono"
              >
                <option value="ADD">ADD — Add New Stock</option>
                <option value="REDUCE">REDUCE — Reduce Stock</option>
                <option value="CORRECTION">CORRECTION — Set Exact Quantity</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                {adjType === "CORRECTION" ? "New Exact Quantity" : "Quantity"}
              </label>
              <input
                type="number"
                min={0}
                required
                value={adjQty}
                onChange={(e) => setAdjQty(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Reason *
              </label>
              <input
                type="text"
                required
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                placeholder="e.g. New shipment received, damaged units, audit count"
                className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveVar(null)}
                className="border border-[#E5E5E7] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#0B0B0C] px-5 py-2 font-mono text-xs uppercase text-white hover:bg-[#D90429]"
              >
                {saving ? "Saving..." : "Record Adjustment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Variation Inventory Table */}
      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Variation SKU</th>
              <th className="p-4">Size</th>
              <th className="p-4">Colour</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {filtered.map((v) => {
              const threshold = v.lowStockThreshold || defaultThreshold;
              const statusLabel =
                v.stock === 0
                  ? "OUT OF STOCK"
                  : v.stock <= threshold
                  ? "LOW STOCK"
                  : "IN STOCK";
              const statusClass =
                v.stock === 0
                  ? "bg-[#D90429] text-white"
                  : v.stock <= threshold
                  ? "bg-[#0B0B0C] text-white"
                  : "bg-[#F5F5F6] text-[#0B0B0C]";

              return (
                <tr key={v.id}>
                  <td className="p-4 font-semibold">{v.product.name}</td>
                  <td className="p-4 font-mono text-[#52525B]">{v.sku}</td>
                  <td className="p-4 font-mono font-bold">{v.size}</td>
                  <td className="p-4">{v.color}</td>
                  <td className="p-4 font-mono font-bold">{v.stock}</td>
                  <td className="p-4">
                    <span
                      className={`font-mono text-[10px] uppercase px-2 py-1 ${statusClass}`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openAdjustModal(v)}
                      className="border border-[#0B0B0C] px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#0B0B0C] hover:text-white transition-colors"
                    >
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Inventory Adjustment History */}
      <div className="border border-[#E5E5E7] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-bold uppercase">
          Inventory Adjustment History
        </h2>
        {adjustments.length === 0 ? (
          <p className="text-xs text-[#52525B]">
            No stock adjustments have been recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase text-[#52525B]">
                <tr>
                  <th className="py-2 pr-4">Date &amp; Time</th>
                  <th className="py-2 pr-4">Product / Variation</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Prev → New</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F6]">
                {adjustments.map((adj) => (
                  <tr key={adj.id}>
                    <td className="py-2.5 pr-4 font-mono text-[10px] text-[#52525B]">
                      {new Date(adj.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold">{adj.productName}</p>
                      <p className="font-mono text-[10px] text-[#52525B]">
                        {adj.variationLabel}
                      </p>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[10px]">
                      {adj.adjustmentType}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {adj.previousQuantity} → {adj.newQuantity}{" "}
                      <span
                        className={
                          adj.delta >= 0 ? "text-emerald-700" : "text-[#D90429]"
                        }
                      >
                        ({adj.delta >= 0 ? `+${adj.delta}` : adj.delta})
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">{adj.reason}</td>
                    <td className="py-2.5 font-mono text-[10px] text-[#52525B]">
                      {adj.userName} ({adj.userEmail})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
