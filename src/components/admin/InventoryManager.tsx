"use client";

import React, { useState } from "react";

interface VariationRow {
  id: string;
  size: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  product: { name: string; sku: string };
}

export function InventoryManager({
  initialVariations,
}: {
  initialVariations: VariationRow[];
}) {
  const [variations, setVariations] = useState(initialVariations);
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = variations.filter((v) => {
    if (filter === "OUT") return v.stock === 0;
    if (filter === "LOW") return v.stock > 0 && v.stock <= v.lowStockThreshold;
    return true;
  });

  const updateStock = async (id: string, stock: number) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      });
      if (res.ok) {
        setVariations((prev) =>
          prev.map((v) => (v.id === id ? { ...v, stock: Math.max(0, stock) } : v))
        );
      }
    } finally {
      setSavingId(null);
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
            Track and update per-size stock quantities in real time.
          </p>
        </div>

        <div className="flex gap-2 font-mono text-xs uppercase">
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

      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Variation SKU</th>
              <th className="p-4">Size</th>
              <th className="p-4">Stock Level</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {filtered.map((v) => {
              const statusLabel =
                v.stock === 0
                  ? "OUT OF STOCK"
                  : v.stock <= v.lowStockThreshold
                  ? "LOW STOCK"
                  : "IN STOCK";
              const statusClass =
                v.stock === 0
                  ? "bg-[#D90429] text-white"
                  : v.stock <= v.lowStockThreshold
                  ? "bg-[#0B0B0C] text-white"
                  : "bg-[#F5F5F6] text-[#0B0B0C]";

              return (
                <tr key={v.id}>
                  <td className="p-4 font-semibold">{v.product.name}</td>
                  <td className="p-4 font-mono text-[#52525B]">{v.sku}</td>
                  <td className="p-4 font-mono font-bold">{v.size}</td>
                  <td className="p-4">
                    <div className="inline-flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        defaultValue={v.stock}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val) && val !== v.stock) {
                            updateStock(v.id, val);
                          }
                        }}
                        className="w-20 border border-[#E5E5E7] px-2.5 py-1 font-mono text-xs"
                      />
                      {savingId === v.id && (
                        <span className="font-mono text-[10px] text-[#D90429]">
                          Saving...
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${statusClass}`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
