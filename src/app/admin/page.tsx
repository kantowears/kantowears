import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const [orders, variations] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.productVariation.findMany({
      include: { product: { select: { name: true, sku: true } } },
    }),
  ]);

  const paidOrders = orders.filter(
    (o) =>
      o.paymentStatus === "PAID" &&
      o.status !== "CANCELLED" &&
      o.status !== "REFUNDED"
  );
  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING_PAYMENT" || o.status === "PAID" || o.status === "PROCESSING"
  ).length;
  const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;

  const inStockCount = variations.filter((v) => v.stock > 0).length;
  const lowStockItems = variations.filter(
    (v) => v.stock > 0 && v.stock <= v.lowStockThreshold
  );
  const outOfStockItems = variations.filter((v) => v.stock === 0);

  // Build simple 7-day revenue series
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayStr = d.toISOString().slice(0, 10);
    const rev = paidOrders
      .filter((o) => o.createdAt.toISOString().slice(0, 10) === dayStr)
      .reduce((s, o) => s + o.totalAmount, 0);
    return { label, rev };
  });
  const maxDayRev = Math.max(100, ...last7Days.map((d) => d.rev));

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                STORE CONTROL CENTRE
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase">
              Dashboard Overview
            </h1>
          </div>
          <Link
            href="/admin/products"
            className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429] transition-colors"
          >
            + Add Product
          </Link>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-[#E5E5E7] bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
              Total Verified Revenue
            </p>
            <p className="mt-2 font-mono text-2xl font-bold">
              ${totalRevenue.toFixed(2)}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#52525B]">
              {paidOrders.length} paid orders
            </p>
          </div>

          <div className="border border-[#E5E5E7] bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
              Orders Breakdown
            </p>
            <p className="mt-2 font-mono text-2xl font-bold">{totalOrders}</p>
            <p className="mt-1 font-mono text-[11px] text-[#52525B]">
              {pendingOrders} pending · {completedOrders} delivered
            </p>
          </div>

          <div className="border border-[#E5E5E7] bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
              Variations In Stock
            </p>
            <p className="mt-2 font-mono text-2xl font-bold">{inStockCount}</p>
            <p className="mt-1 font-mono text-[11px] text-[#52525B]">
              Across {variations.length} total SKUs
            </p>
          </div>

          <div className="border border-[#D90429] bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D90429]">
              Inventory Alerts
            </p>
            <p className="mt-2 font-mono text-2xl font-bold">
              {lowStockItems.length + outOfStockItems.length}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#52525B]">
              {lowStockItems.length} low-stock · {outOfStockItems.length} out-of-stock
            </p>
          </div>
        </div>

        {/* 7-Day Sales Performance + Low Stock Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 border border-[#E5E5E7] bg-white p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-base font-bold uppercase">
                7-Day Revenue Performance
              </h2>
              <Link
                href="/admin/analytics"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D90429] hover:underline"
              >
                Full Analytics →
              </Link>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-[#E5E5E7]">
              {last7Days.map((d) => {
                const heightPct = Math.max(6, Math.round((d.rev / maxDayRev) * 100));
                return (
                  <div key={d.label} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono text-[10px] text-[#52525B]">
                      ${d.rev.toFixed(0)}
                    </span>
                    <div
                      className="w-full bg-[#0B0B0C] hover:bg-[#D90429] transition-colors"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-3 pt-2 text-center font-mono text-[10px] uppercase text-[#52525B]">
              {last7Days.map((d) => (
                <span key={d.label}>{d.label}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#E5E5E7] bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold uppercase">
                Stock Alerts
              </h2>
              <Link
                href="/admin/inventory"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D90429] hover:underline"
              >
                Manage Stock →
              </Link>
            </div>
            <div className="divide-y divide-[#E5E5E7] max-h-56 overflow-y-auto">
              {[...outOfStockItems, ...lowStockItems].slice(0, 6).map((v) => (
                <div
                  key={v.id}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold">{v.product.name}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      Size {v.size} · {v.sku}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                      v.stock === 0
                        ? "bg-[#D90429] text-white"
                        : "bg-[#0B0B0C] text-white"
                    }`}
                  >
                    {v.stock === 0 ? "OUT OF STOCK" : `${v.stock} LEFT`}
                  </span>
                </div>
              ))}
              {lowStockItems.length + outOfStockItems.length === 0 && (
                <p className="py-8 text-center font-mono text-xs text-[#52525B]">
                  All variations are well stocked.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="border border-[#E5E5E7] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold uppercase">
              Recent Order Activity
            </h2>
            <Link
              href="/admin/orders"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D90429] hover:underline"
            >
              View All Orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E5E7] font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
                <tr>
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E7]">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-semibold">
                      {o.orderReference}
                    </td>
                    <td className="py-3 pr-4">{o.customerName}</td>
                    <td className="py-3 pr-4 font-mono">{o.items.length}</td>
                    <td className="py-3 pr-4 font-mono font-semibold">
                      ${o.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4 font-mono">{o.paymentStatus}</td>
                    <td className="py-3">
                      <span className="bg-[#F5F5F6] border border-[#E5E5E7] px-2 py-0.5 font-mono text-[10px] uppercase">
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
