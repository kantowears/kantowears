"use client";

import React from "react";
import { formatAdminNgn } from "@/lib/currency";
import type { InvestorFinancialReport } from "@/lib/financials";

export function FinancialReportsView({
  report,
}: {
  report: InvestorFinancialReport;
}) {
  const handleExportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Verified Revenue", formatAdminNgn(report.revenue)],
      ["Cost of Goods Sold (COGS)", formatAdminNgn(report.cogs)],
      ["Gross Profit", formatAdminNgn(report.grossProfit)],
      ["Gross Profit Margin (%)", `${report.grossProfitMarginPct}%`],
      ["Payment Gateway Fees", formatAdminNgn(report.gatewayFees)],
      ["Operating Expenses", formatAdminNgn(report.operatingExpensesTotal)],
      ["Net Operating Profit", formatAdminNgn(report.netOperatingProfit)],
      ["Net Profit Margin (%)", `${report.netProfitMarginPct}%`],
      ["Verified Orders", String(report.verifiedOrderCount)],
      ["Total Units Sold", String(report.totalUnitsSold)],
      ["Cost per Outfit", formatAdminNgn(report.costPerOutfit)],
      ["Average Order Value", formatAdminNgn(report.averageOrderValue)],
      ["Refund Rate (%)", `${report.refundRatePct}%`],
      ["Inventory Turnover", `${report.inventoryTurnover}x`],
      ["Total Settled to Bank", formatAdminNgn(report.totalSettledToBank)],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kanto-investor-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5 print:border-0">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D90429]">
            INVESTOR &amp; GRANT ACCOUNTABILITY REPORT
          </p>
          <h1 className="font-display text-3xl font-extrabold uppercase mt-1">
            Financial &amp; Profit Report
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Computed strictly from backend-verified payments, historical unit production costs at time of sale, gateway fees, and recorded operating expenses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={handleExportCsv}
            className="border border-[#0B0B0C] bg-white px-4 py-2 font-mono text-xs uppercase hover:bg-[#0B0B0C] hover:text-white transition-colors"
          >
            Export CSV ↓
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-[#0B0B0C] px-4 py-2 font-mono text-xs uppercase text-white hover:bg-[#D90429] transition-colors"
          >
            Print Investor Report
          </button>
        </div>
      </div>

      {/* Period Snapshots */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            Today&apos;s Verified Sales
          </p>
          <p className="font-mono text-2xl font-bold mt-2">
            {formatAdminNgn(report.dailyRevenue)}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            7-Day Verified Sales
          </p>
          <p className="font-mono text-2xl font-bold mt-2">
            {formatAdminNgn(report.weeklyRevenue)}
          </p>
        </div>
        <div className="border border-[#E5E5E7] bg-white p-5">
          <p className="font-mono text-[10px] uppercase text-[#52525B]">
            30-Day Verified Sales
          </p>
          <p className="font-mono text-2xl font-bold mt-2">
            {formatAdminNgn(report.monthlyRevenue)}
          </p>
        </div>
      </div>

      {/* P&L Income Statement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#0B0B0C] bg-white p-6 space-y-4">
          <div className="border-b border-[#E5E5E7] pb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold uppercase">
              Profit &amp; Loss Statement (P&amp;L)
            </h2>
            <span className="font-mono text-[10px] uppercase text-[#52525B]">
              {report.verifiedOrderCount} Verified Orders · {report.totalUnitsSold} Outfits Sold
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between py-1.5">
              <span className="font-semibold text-[#0B0B0C]">
                Verified Sales Revenue
              </span>
              <span className="font-bold">{formatAdminNgn(report.revenue)}</span>
            </div>
            <div className="flex justify-between py-1.5 text-[#D90429]">
              <span>− Production Costs (COGS at time of sale)</span>
              <span>−{formatAdminNgn(report.cogs)}</span>
            </div>
            <div className="flex justify-between border-y border-[#0B0B0C] py-2.5 bg-[#F5F5F6] px-2 font-bold">
              <span>
                = Gross Profit ({report.grossProfitMarginPct}% Margin)
              </span>
              <span>{formatAdminNgn(report.grossProfit)}</span>
            </div>

            <div className="pt-2 space-y-1.5 text-[#52525B]">
              <div className="flex justify-between">
                <span>− Payment Gateway Processing Fees</span>
                <span>−{formatAdminNgn(report.gatewayFees)}</span>
              </div>
              {Object.entries(report.expensesByCategory).map(([cat, amt]) => (
                <div key={cat} className="flex justify-between">
                  <span>− {cat.replace(/_/g, " ")}</span>
                  <span>−{formatAdminNgn(amt)}</span>
                </div>
              ))}
              {Object.keys(report.expensesByCategory).length === 0 && (
                <div className="flex justify-between text-[#71717A]">
                  <span>− Operating Expenses (Advertising, Logistics, Rent, etc.)</span>
                  <span>−{formatAdminNgn(0)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between border-t-2 border-[#0B0B0C] pt-3 text-sm font-bold">
              <span>
                = Net Operating Profit ({report.netProfitMarginPct}% Margin)
              </span>
              <span
                className={
                  report.netOperatingProfit >= 0
                    ? "text-[#0B0B0C]"
                    : "text-[#D90429]"
                }
              >
                {formatAdminNgn(report.netOperatingProfit)}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#52525B]">
            Operating profit is before applicable taxes and financing costs.
          </p>
        </div>

        {/* Unit Economics & Bank Settlements */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-[#E5E5E7] bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-extrabold uppercase">
              Unit Economics &amp; Inventory Health
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="border border-[#E5E5E7] p-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Cost per Outfit
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {formatAdminNgn(report.costPerOutfit)}
                </p>
              </div>
              <div className="border border-[#E5E5E7] p-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Average Order Value
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {formatAdminNgn(report.averageOrderValue)}
                </p>
              </div>
              <div className="border border-[#E5E5E7] p-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Refund Rate
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {report.refundRatePct}% ({report.refundCount})
                </p>
              </div>
              <div className="border border-[#E5E5E7] p-3">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Inventory Turnover
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {report.inventoryTurnover}×
                </p>
              </div>
              <div className="border border-[#E5E5E7] p-3 col-span-2">
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Remaining Stock Valuation ({report.inventoryUnitsRemaining} units)
                </p>
                <p className="font-mono text-base font-bold mt-1">
                  {formatAdminNgn(report.inventoryValue)}
                </p>
              </div>
            </div>
          </div>

          <div className="border border-[#E5E5E7] bg-white p-6 space-y-2.5 text-xs font-mono">
            <h2 className="font-display text-base font-extrabold uppercase font-sans">
              Bank Settlement Reconciliation
            </h2>
            <div className="flex justify-between">
              <span className="text-[#52525B]">Settled to Bank</span>
              <span className="font-bold">
                {formatAdminNgn(report.totalSettledToBank)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52525B]">Pending Settlement</span>
              <span className="font-bold text-[#D90429]">
                {formatAdminNgn(report.pendingSettlementAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sales by Product */}
      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <div className="border-b border-[#E5E5E7] bg-[#F5F5F6] px-5 py-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
            Sales &amp; Gross Profit by Product
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase text-[#52525B]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4 text-right">Units Sold</th>
              <th className="p-4 text-right">Revenue</th>
              <th className="p-4 text-right">COGS</th>
              <th className="p-4 text-right">Gross Profit</th>
              <th className="p-4 text-right">Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {report.salesByProduct.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center font-mono text-[#52525B]">
                  No verified sales recorded yet.
                </td>
              </tr>
            ) : (
              report.salesByProduct.map((p) => (
                <tr key={p.key}>
                  <td className="p-4 font-semibold">{p.name}</td>
                  <td className="p-4 text-right font-mono">{p.units}</td>
                  <td className="p-4 text-right font-mono">
                    {formatAdminNgn(p.revenue)}
                  </td>
                  <td className="p-4 text-right font-mono text-[#52525B]">
                    {formatAdminNgn(p.cost)}
                  </td>
                  <td className="p-4 text-right font-mono font-bold">
                    {formatAdminNgn(p.grossProfit)}
                  </td>
                  <td className="p-4 text-right font-mono">{p.marginPct}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Sales by Size, Color, Country */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-[#E5E5E7] bg-white p-5">
          <h3 className="font-mono text-xs font-bold uppercase mb-3">
            Sales by Size
          </h3>
          <ul className="divide-y divide-[#E5E5E7] text-xs">
            {report.salesBySize.length === 0 ? (
              <li className="py-3 text-[#52525B] font-mono">No data</li>
            ) : (
              report.salesBySize.map((s) => (
                <li key={s.size} className="py-2 flex justify-between font-mono">
                  <span>Size {s.size}</span>
                  <span>
                    {s.units} units · {formatAdminNgn(s.revenue)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="border border-[#E5E5E7] bg-white p-5">
          <h3 className="font-mono text-xs font-bold uppercase mb-3">
            Sales by Colour
          </h3>
          <ul className="divide-y divide-[#E5E5E7] text-xs">
            {report.salesByColor.length === 0 ? (
              <li className="py-3 text-[#52525B] font-mono">No data</li>
            ) : (
              report.salesByColor.map((c) => (
                <li key={c.color} className="py-2 flex justify-between font-mono">
                  <span>{c.color}</span>
                  <span>
                    {c.units} units · {formatAdminNgn(c.revenue)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="border border-[#E5E5E7] bg-white p-5">
          <h3 className="font-mono text-xs font-bold uppercase mb-3">
            Sales by Country
          </h3>
          <ul className="divide-y divide-[#E5E5E7] text-xs">
            {report.salesByCountry.length === 0 ? (
              <li className="py-3 text-[#52525B] font-mono">No data</li>
            ) : (
              report.salesByCountry.map((c) => (
                <li key={c.country} className="py-2 flex justify-between font-mono">
                  <span>{c.country}</span>
                  <span>
                    {c.orders} orders · {formatAdminNgn(c.revenue)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Sales by Month */}
      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <div className="border-b border-[#E5E5E7] bg-[#F5F5F6] px-5 py-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
            Monthly Revenue &amp; Gross Profit Trend
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase text-[#52525B]">
            <tr>
              <th className="p-4">Month</th>
              <th className="p-4 text-right">Orders</th>
              <th className="p-4 text-right">Units</th>
              <th className="p-4 text-right">Revenue</th>
              <th className="p-4 text-right">COGS</th>
              <th className="p-4 text-right">Gross Profit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {report.salesByMonth.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center font-mono text-[#52525B]">
                  No monthly data yet.
                </td>
              </tr>
            ) : (
              report.salesByMonth.map((m) => (
                <tr key={m.month}>
                  <td className="p-4 font-mono font-bold">{m.month}</td>
                  <td className="p-4 text-right font-mono">{m.orders}</td>
                  <td className="p-4 text-right font-mono">{m.units}</td>
                  <td className="p-4 text-right font-mono">
                    {formatAdminNgn(m.revenue)}
                  </td>
                  <td className="p-4 text-right font-mono text-[#52525B]">
                    {formatAdminNgn(m.cogs)}
                  </td>
                  <td className="p-4 text-right font-mono font-bold">
                    {formatAdminNgn(m.grossProfit)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
