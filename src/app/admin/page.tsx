import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { getProductInventoryStatus } from "@/lib/inventory-metrics";
import { formatAdminNgn } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "view_dashboard" })) {
    return (
      <AdminShell
        adminName={admin.name}
        adminEmail={admin.email}
        adminRole={admin.role}
        adminPermissions={admin.permissions}
      >
        <AccessDenied />
      </AdminShell>
    );
  }

  const [ordersRes, productsRes, variationsRes, adjustmentsRes, storeConfigRes] =
    await Promise.allSettled([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.product.findMany({
        include: {
          variations: { select: { stock: true, lowStockThreshold: true } },
        },
      }),
      prisma.productVariation.findMany({
        include: { product: { select: { name: true, sku: true } } },
        orderBy: { stock: "asc" },
      }),
      prisma.inventoryAdjustment.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.storeConfig.findUnique({
        where: { id: "default" },
        select: { lowStockDefaultThreshold: true },
      }),
    ]);

  const orders = ordersRes.status === "fulfilled" ? ordersRes.value : [];
  const products = productsRes.status === "fulfilled" ? productsRes.value : [];
  const variations =
    variationsRes.status === "fulfilled" ? variationsRes.value : [];
  const recentAdjustments =
    adjustmentsRes.status === "fulfilled" ? adjustmentsRes.value : [];
  const storeConfig =
    storeConfigRes.status === "fulfilled" ? storeConfigRes.value : null;

  for (const res of [
    ordersRes,
    productsRes,
    variationsRes,
    adjustmentsRes,
    storeConfigRes,
  ]) {
    if (res.status === "rejected") {
      console.error("[admin/page] Query failed:", res.reason);
    }
  }

  const defaultThreshold = storeConfig?.lowStockDefaultThreshold ?? 10;

  // Sales statistics
  const paidOrders = orders.filter(
    (o) =>
      o.paymentStatus === "PAID" &&
      o.status !== "CANCELLED" &&
      o.status !== "REFUNDED"
  );
  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalAmount, 0);

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const monthPrefix = todayStr.slice(0, 7);

  const todaysSales = paidOrders
    .filter((o) => o.createdAt.toISOString().slice(0, 10) === todayStr)
    .reduce((s, o) => s + o.totalAmount, 0);
  const monthlySales = paidOrders
    .filter((o) => o.createdAt.toISOString().slice(0, 7) === monthPrefix)
    .reduce((s, o) => s + o.totalAmount, 0);
  const averageOrderValue =
    paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

  // Order statistics
  const totalOrders = orders.length;
  const newOrders = orders.filter(
    (o) =>
      o.status === "PENDING" ||
      o.status === "PENDING_PAYMENT" ||
      o.status === "PAID"
  ).length;
  const processingOrders = orders.filter(
    (o) =>
      o.status === "PROCESSING" ||
      o.status === "READY_FOR_DISPATCH" ||
      o.status === "DISPATCHED_TO_BUS_PARK" ||
      o.status === "READY_FOR_PICKUP" ||
      o.status === "SHIPPED"
  ).length;
  const completedOrders = orders.filter(
    (o) => o.status === "COLLECTED" || o.status === "DELIVERED"
  ).length;
  const cancelledOrders = orders.filter(
    (o) => o.status === "CANCELLED" || o.status === "REFUNDED"
  ).length;

  // Product & inventory statistics
  const totalProducts = products.length;
  const totalUnitsInStock = variations.reduce((s, v) => s + v.stock, 0);
  const lowStockProductsCount = products.filter(
    (p) => getProductInventoryStatus(p.variations, defaultThreshold) === "LOW_STOCK"
  ).length;
  const outOfStockProductsCount = products.filter(
    (p) =>
      getProductInventoryStatus(p.variations, defaultThreshold) === "OUT_OF_STOCK"
  ).length;

  const lowStockVariations = variations.filter(
    (v) => v.stock > 0 && v.stock <= (v.lowStockThreshold || defaultThreshold)
  );
  const outOfStockVariations = variations.filter((v) => v.stock === 0);

  // Best-selling products
  const bestSellersMap = new Map<
    string,
    { name: string; units: number; revenue: number }
  >();
  for (const o of paidOrders) {
    for (const item of o.items) {
      const key = item.productId || item.productName;
      const prev = bestSellersMap.get(key) || {
        name: item.productName,
        units: 0,
        revenue: 0,
      };
      prev.units += item.quantity;
      prev.revenue += item.lineTotal;
      bestSellersMap.set(key, prev);
    }
  }
  const bestSellers = Array.from(bestSellersMap.values())
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);

  // 7-day revenue chart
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
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#9E1B24]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
                STORE CONTROL CENTRE
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase">
              Dashboard Overview
            </h1>
          </div>
          {canAccessPage(admin, { permission: "manage_products" }) && (
            <Link
              href="/admin/products"
              className="bg-[#181A1F] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors"
            >
              + Add Product
            </Link>
          )}
        </div>

        {/* Sales Statistics */}
        <section className="space-y-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#525866]">
            Sales Statistics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#DCE1EA] bg-white p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Total Revenue
              </p>
              <p className="mt-2 font-mono text-2xl font-bold">
                {formatAdminNgn(totalRevenue)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#525866]">
                {paidOrders.length} verified paid orders
              </p>
            </div>
            <div className="border border-[#DCE1EA] bg-white p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Today&apos;s Sales
              </p>
              <p className="mt-2 font-mono text-2xl font-bold">
                {formatAdminNgn(todaysSales)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#525866]">
                {todayStr}
              </p>
            </div>
            <div className="border border-[#DCE1EA] bg-white p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Monthly Sales
              </p>
              <p className="mt-2 font-mono text-2xl font-bold">
                {formatAdminNgn(monthlySales)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#525866]">
                Current month ({monthPrefix})
              </p>
            </div>
            <div className="border border-[#DCE1EA] bg-white p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Average Order Value
              </p>
              <p className="mt-2 font-mono text-2xl font-bold">
                {formatAdminNgn(averageOrderValue)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#525866]">
                Across paid orders
              </p>
            </div>
          </div>
        </section>

        {/* Product & Order Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="space-y-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#525866]">
              Product &amp; Stock Statistics
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Listed Products
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {totalProducts}
                </p>
              </div>
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Units In Stock
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {totalUnitsInStock}
                </p>
              </div>
              <div className="border border-[#181A1F] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Low-Stock Prod.
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {lowStockProductsCount}
                </p>
              </div>
              <div className="border border-[#9E1B24] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#9E1B24]">
                  Out-of-Stock
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold text-[#9E1B24]">
                  {outOfStockProductsCount}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#525866]">
              Order Statistics
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Total
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {totalOrders}
                </p>
              </div>
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  New
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">{newOrders}</p>
              </div>
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Processing
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {processingOrders}
                </p>
              </div>
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Completed
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {completedOrders}
                </p>
              </div>
              <div className="border border-[#DCE1EA] bg-white p-4">
                <p className="font-mono text-[10px] uppercase text-[#9E1B24]">
                  Cancelled
                </p>
                <p className="mt-1.5 font-mono text-xl font-bold">
                  {cancelledOrders}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* 7-Day Sales Performance + Inventory Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 border border-[#DCE1EA] bg-white p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-base font-bold uppercase">
                7-Day Sales Performance
              </h2>
              {canAccessPage(admin, { permission: "view_analytics" }) && (
                <Link
                  href="/admin/analytics"
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
                >
                  Full Analytics →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-[#DCE1EA]">
              {last7Days.map((d) => {
                const heightPct = Math.max(
                  6,
                  Math.round((d.rev / maxDayRev) * 100)
                );
                return (
                  <div
                    key={d.label}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="font-mono text-[10px] text-[#525866]">
                      {formatAdminNgn(d.rev)}
                    </span>
                    <div
                      className="w-full bg-[#181A1F] hover:bg-[#9E1B24] transition-colors"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="font-mono text-[10px] uppercase text-[#525866]">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#DCE1EA] bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold uppercase">
                Inventory Alerts ({lowStockVariations.length + outOfStockVariations.length})
              </h2>
              {canAccessPage(admin, { permission: "manage_inventory" }) && (
                <Link
                  href="/admin/inventory"
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
                >
                  Manage Stock →
                </Link>
              )}
            </div>
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {outOfStockVariations.length === 0 &&
              lowStockVariations.length === 0 ? (
                <p className="text-xs text-[#525866]">
                  All variations are above low-stock thresholds ({defaultThreshold} units).
                </p>
              ) : (
                [...outOfStockVariations, ...lowStockVariations]
                  .slice(0, 10)
                  .map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between border-b border-[#F2F4F8] pb-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold">{v.product.name}</p>
                        <p className="font-mono text-[10px] text-[#525866]">
                          {v.size} · {v.color} · {v.sku}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 ${
                          v.stock === 0
                            ? "bg-[#9E1B24] text-white"
                            : "bg-[#F2F4F8] text-[#181A1F]"
                        }`}
                      >
                        {v.stock === 0 ? "OUT" : `${v.stock} LEFT`}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>

        {/* Best-Selling Products + Recent Stock Adjustments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[#DCE1EA] bg-white p-6">
            <h2 className="font-display text-base font-bold uppercase mb-4">
              Best-Selling Products
            </h2>
            {bestSellers.length === 0 ? (
              <p className="text-xs text-[#525866]">No verified sales yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {bestSellers.map((p, idx) => (
                  <div
                    key={`${p.name}-${idx}`}
                    className="flex items-center justify-between border-b border-[#F2F4F8] pb-2"
                  >
                    <span className="font-semibold">
                      {idx + 1}. {p.name}
                    </span>
                    <span className="font-mono text-[#525866]">
                      {p.units} sold ·{" "}
                      <strong className="text-[#181A1F]">
                        ${p.revenue.toFixed(2)}
                      </strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-[#DCE1EA] bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold uppercase">
                Recent Stock Adjustments
              </h2>
              {canAccessPage(admin, { permission: "manage_inventory" }) && (
                <Link
                  href="/admin/inventory"
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
                >
                  Full History →
                </Link>
              )}
            </div>
            {recentAdjustments.length === 0 ? (
              <p className="text-xs text-[#525866]">
                No stock adjustments recorded yet.
              </p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {recentAdjustments.map((adj) => (
                  <div
                    key={adj.id}
                    className="flex items-center justify-between border-b border-[#F2F4F8] pb-2"
                  >
                    <div>
                      <p className="font-semibold">{adj.productName}</p>
                      <p className="font-mono text-[10px] text-[#525866]">
                        {adj.variationLabel} · {adj.reason} · by {adj.userName}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        adj.delta >= 0 ? "text-emerald-700" : "text-[#9E1B24]"
                      }`}
                    >
                      {adj.delta >= 0 ? `+${adj.delta}` : adj.delta} (
                      {adj.previousQuantity}→{adj.newQuantity})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="border border-[#DCE1EA] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold uppercase">
              Recent Orders
            </h2>
            {canAccessPage(admin, { permission: "manage_orders" }) && (
              <Link
                href="/admin/orders"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
              >
                All Orders →
              </Link>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DCE1EA] font-mono text-[10px] uppercase text-[#525866]">
                <tr>
                  <th className="py-2 pr-4">Reference</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Items</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Payment</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F4F8]">
                {orders.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-semibold">
                      {o.orderReference}
                    </td>
                    <td className="py-3 pr-4">{o.customerName}</td>
                    <td className="py-3 pr-4">{o.items.length}</td>
                    <td className="py-3 pr-4 font-mono">
                      {formatAdminNgn(o.totalAmount)}
                    </td>
                    <td className="py-3 pr-4 font-mono">{o.paymentStatus}</td>
                    <td className="py-3 font-mono">{o.status}</td>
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
