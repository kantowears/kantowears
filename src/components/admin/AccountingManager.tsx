"use client";

import React, { useState } from "react";
import { formatAdminNgn, ngnToUsd } from "@/lib/currency";

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  productionCost: number;
}

interface ProductionCostRow {
  id: string;
  productName: string;
  sku: string | null;
  batchCode: string;
  quantityProduced: number;
  totalBatchCost: number;
  unitCost: number;
  recordedBy: string;
  createdAt: string | Date;
}

interface ExpenseRow {
  id: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string | Date;
  reference: string | null;
  recordedBy: string;
}

interface SettlementRow {
  id: string;
  gateway: string;
  settlementReference: string;
  grossAmount: number;
  gatewayFees: number;
  settledAmount: number;
  bankName: string | null;
  settledAt: string | Date;
  status: string;
}

interface LedgerRow {
  id: string;
  entryDate: string | Date;
  type: string;
  category: string;
  reference: string;
  debit: number;
  credit: number;
  netAmount: number;
  description: string;
  createdBy: string;
}

export function AccountingManager({
  products,
  initialProductionCosts,
  initialExpenses,
  initialSettlements,
  initialLedger,
}: {
  products: ProductOption[];
  initialProductionCosts: ProductionCostRow[];
  initialExpenses: ExpenseRow[];
  initialSettlements: SettlementRow[];
  initialLedger: LedgerRow[];
}) {
  const [tab, setTab] = useState<"COSTS" | "EXPENSES" | "SETTLEMENTS" | "LEDGER">("COSTS");

  const [costs, setCosts] = useState(initialProductionCosts);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [settlements, setSettlements] = useState(initialSettlements);
  const [ledger] = useState(initialLedger);

  // Production cost form
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [batchCode, setBatchCode] = useState("");
  const [qtyProduced, setQtyProduced] = useState("50");
  const [materialNgn, setMaterialNgn] = useState("500000");
  const [sewingNgn, setSewingNgn] = useState("250000");
  const [buttonsNgn, setButtonsNgn] = useState("50000");
  const [labelsNgn, setLabelsNgn] = useState("50000");
  const [packagingNgn, setPackagingNgn] = useState("150000");
  const [applyToProduct, setApplyToProduct] = useState(true);
  const [savingCost, setSavingCost] = useState(false);

  // Expense form
  const [expCategory, setExpCategory] = useState("ADVERTISING");
  const [expDesc, setExpDesc] = useState("");
  const [expAmountNgn, setExpAmountNgn] = useState("");
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [savingExp, setSavingExp] = useState(false);

  // Settlement form
  const [stlGateway, setStlGateway] = useState("PAYSTACK");
  const [stlRef, setStlRef] = useState("");
  const [stlGrossNgn, setStlGrossNgn] = useState("");
  const [stlFeesNgn, setStlFeesNgn] = useState("0");
  const [stlBank, setStlBank] = useState("");
  const [savingStl, setSavingStl] = useState(false);

  const handleSaveProductionCost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCost(true);
    try {
      const res = await fetch("/api/admin/accounting/production-costs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: productId || undefined,
          batchCode: batchCode || undefined,
          quantityProduced: Number(qtyProduced),
          materialCost: ngnToUsd(Number(materialNgn) || 0),
          sewingCost: ngnToUsd(Number(sewingNgn) || 0),
          buttonsCost: ngnToUsd(Number(buttonsNgn) || 0),
          labelsCost: ngnToUsd(Number(labelsNgn) || 0),
          packagingCost: ngnToUsd(Number(packagingNgn) || 0),
          applyToProductCost: applyToProduct,
        }),
      });
      const data = (await res.json()) as { record?: ProductionCostRow; error?: string };
      if (res.ok && data.record) {
        setCosts((prev) => [data.record!, ...prev]);
        setBatchCode("");
      } else {
        alert(data.error || "Failed to record production cost.");
      }
    } finally {
      setSavingCost(false);
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExp(true);
    try {
      const res = await fetch("/api/admin/accounting/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: expCategory,
          description: expDesc,
          amount: ngnToUsd(Number(expAmountNgn) || 0),
          expenseDate: expDate,
        }),
      });
      const data = (await res.json()) as { expense?: ExpenseRow; error?: string };
      if (res.ok && data.expense) {
        setExpenses((prev) => [data.expense!, ...prev]);
        setExpDesc("");
        setExpAmountNgn("");
      } else {
        alert(data.error || "Failed to record expense.");
      }
    } finally {
      setSavingExp(false);
    }
  };

  const handleSaveSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStl(true);
    try {
      const res = await fetch("/api/admin/accounting/settlements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gateway: stlGateway,
          settlementReference: stlRef || undefined,
          grossAmount: ngnToUsd(Number(stlGrossNgn) || 0),
          gatewayFees: ngnToUsd(Number(stlFeesNgn) || 0),
          bankName: stlBank || undefined,
        }),
      });
      const data = (await res.json()) as { settlement?: SettlementRow; error?: string };
      if (res.ok && data.settlement) {
        setSettlements((prev) => [data.settlement!, ...prev]);
        setStlRef("");
        setStlGrossNgn("");
      } else {
        alert(data.error || "Failed to record settlement.");
      }
    } finally {
      setSavingStl(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Accounting &amp; Production Costs
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Record production batches (material, sewing, buttons, labels, packaging), operating expenses, bank settlements, and inspect the audit ledger.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["COSTS", "Production Costs"],
            ["EXPENSES", "Operating Expenses"],
            ["SETTLEMENTS", "Bank Settlements"],
            ["LEDGER", "Accounting Ledger"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 font-mono text-xs uppercase border ${
              tab === key
                ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                : "bg-white text-[#52525B] border-[#E5E5E7] hover:border-[#0B0B0C]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "COSTS" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProductionCost}
            className="border border-[#E5E5E7] bg-white p-6 space-y-4 text-xs"
          >
            <h2 className="font-mono text-xs font-bold uppercase">
              Record Production Batch Cost (NGN ₦)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Product
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full border border-[#E5E5E7] bg-white px-3 py-2"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Batch Code (Optional)
                </label>
                <input
                  type="text"
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  placeholder="BATCH-2026-01"
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Quantity Produced *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={qtyProduced}
                  onChange={(e) => setQtyProduced(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Material Cost (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={materialNgn}
                  onChange={(e) => setMaterialNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Sewing / Tailoring (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={sewingNgn}
                  onChange={(e) => setSewingNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Buttons &amp; Trims (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={buttonsNgn}
                  onChange={(e) => setButtonsNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Labels &amp; Tags (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={labelsNgn}
                  onChange={(e) => setLabelsNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Packaging (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={packagingNgn}
                  onChange={(e) => setPackagingNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <label className="flex items-center gap-2 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyToProduct}
                  onChange={(e) => setApplyToProduct(e.target.checked)}
                />
                <span>Update product&apos;s current unit cost for future orders</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={savingCost}
              className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase text-white hover:bg-[#D90429] disabled:opacity-50"
            >
              {savingCost ? "Recording..." : "Save Production Cost Batch"}
            </button>
          </form>

          <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
                <tr>
                  <th className="p-4">Batch</th>
                  <th className="p-4">Product</th>
                  <th className="p-4 text-right">Qty</th>
                  <th className="p-4 text-right">Total Cost</th>
                  <th className="p-4 text-right">Unit Cost</th>
                  <th className="p-4">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7]">
                {costs.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-mono font-bold">{c.batchCode}</td>
                    <td className="p-4">{c.productName}</td>
                    <td className="p-4 text-right font-mono">{c.quantityProduced}</td>
                    <td className="p-4 text-right font-mono">
                      {formatAdminNgn(c.totalBatchCost)}
                    </td>
                    <td className="p-4 text-right font-mono font-bold">
                      {formatAdminNgn(c.unitCost)}
                    </td>
                    <td className="p-4 font-mono text-[#52525B]">{c.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "EXPENSES" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveExpense}
            className="border border-[#E5E5E7] bg-white p-6 space-y-4 text-xs"
          >
            <h2 className="font-mono text-xs font-bold uppercase">
              Record Operating Expense (NGN ₦)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full border border-[#E5E5E7] bg-white px-3 py-2"
                >
                  <option value="ADVERTISING">Advertising</option>
                  <option value="LOGISTICS">Logistics (Paid by Kanto)</option>
                  <option value="RENT">Office / Studio Rent</option>
                  <option value="SALARIES">Salaries &amp; Wages</option>
                  <option value="PACKAGING">Packaging Supplies</option>
                  <option value="UTILITIES">Utilities &amp; Internet</option>
                  <option value="OTHER">Other Operating Expense</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="e.g. Meta & Instagram campaign — December Drop"
                  className="w-full border border-[#E5E5E7] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Amount (₦) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={expAmountNgn}
                  onChange={(e) => setExpAmountNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingExp}
              className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase text-white hover:bg-[#D90429] disabled:opacity-50"
            >
              {savingExp ? "Recording..." : "Record Expense"}
            </button>
          </form>

          <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7]">
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="p-4 font-mono">
                      {new Date(ex.expenseDate).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-mono">{ex.category}</td>
                    <td className="p-4">{ex.description}</td>
                    <td className="p-4 text-right font-mono font-bold">
                      {formatAdminNgn(ex.amount)}
                    </td>
                    <td className="p-4 font-mono text-[#52525B]">{ex.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "SETTLEMENTS" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSettlement}
            className="border border-[#E5E5E7] bg-white p-6 space-y-4 text-xs"
          >
            <h2 className="font-mono text-xs font-bold uppercase">
              Record Bank Settlement (NGN ₦)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Gateway
                </label>
                <select
                  value={stlGateway}
                  onChange={(e) => setStlGateway(e.target.value)}
                  className="w-full border border-[#E5E5E7] bg-white px-3 py-2"
                >
                  <option value="PAYSTACK">Paystack</option>
                  <option value="FLUTTERWAVE">Flutterwave</option>
                  <option value="BANK_TRANSFER">Direct Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Settlement Reference
                </label>
                <input
                  type="text"
                  value={stlRef}
                  onChange={(e) => setStlRef(e.target.value)}
                  placeholder="STL-2026-001"
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Gross Amount (₦) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={stlGrossNgn}
                  onChange={(e) => setStlGrossNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Gateway Fees (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={stlFeesNgn}
                  onChange={(e) => setStlFeesNgn(e.target.value)}
                  className="w-full border border-[#E5E5E7] px-3 py-2 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                  Destination Bank Name
                </label>
                <input
                  type="text"
                  value={stlBank}
                  onChange={(e) => setStlBank(e.target.value)}
                  placeholder="GTBank / Zenith Bank"
                  className="w-full border border-[#E5E5E7] px-3 py-2"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingStl}
              className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase text-white hover:bg-[#D90429] disabled:opacity-50"
            >
              {savingStl ? "Recording..." : "Record Settlement"}
            </button>
          </form>

          <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Gateway</th>
                  <th className="p-4">Reference</th>
                  <th className="p-4 text-right">Gross</th>
                  <th className="p-4 text-right">Fees</th>
                  <th className="p-4 text-right">Settled to Bank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7]">
                {settlements.map((s) => (
                  <tr key={s.id}>
                    <td className="p-4 font-mono">
                      {new Date(s.settledAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-mono">{s.gateway}</td>
                    <td className="p-4 font-mono">{s.settlementReference}</td>
                    <td className="p-4 text-right font-mono">
                      {formatAdminNgn(s.grossAmount)}
                    </td>
                    <td className="p-4 text-right font-mono text-[#D90429]">
                      −{formatAdminNgn(s.gatewayFees)}
                    </td>
                    <td className="p-4 text-right font-mono font-bold">
                      {formatAdminNgn(s.settledAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "LEDGER" && (
        <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Type</th>
                <th className="p-4">Reference</th>
                <th className="p-4">Description</th>
                <th className="p-4 text-right">Net Impact</th>
                <th className="p-4">By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {ledger.map((entry) => (
                <tr key={entry.id}>
                  <td className="p-4 font-mono">
                    {new Date(entry.entryDate).toLocaleDateString()}
                  </td>
                  <td className="p-4 font-mono font-semibold">{entry.type}</td>
                  <td className="p-4 font-mono">{entry.reference}</td>
                  <td className="p-4">{entry.description}</td>
                  <td
                    className={`p-4 text-right font-mono font-bold ${
                      entry.netAmount >= 0 ? "text-[#0B0B0C]" : "text-[#D90429]"
                    }`}
                  >
                    {entry.netAmount >= 0 ? "+" : "−"}
                    {formatAdminNgn(Math.abs(entry.netAmount))}
                  </td>
                  <td className="p-4 font-mono text-[#52525B]">{entry.createdBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
