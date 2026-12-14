import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { formatAdminNgn } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "manage_orders" })) {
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

  const [transactions, unpaidOrders] = await Promise.all([
    prisma.paymentTransaction.findMany({
      include: {
        order: {
          select: {
            orderReference: true,
            customerName: true,
            customerEmail: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { paymentStatus: { not: "PAID" } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <div className="space-y-8">
        <div className="border-b border-[#E5E5E7] pb-5">
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Payment Records
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Monitor store payment transactions, verification status, and unpaid orders.
          </p>
        </div>

        <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Transaction Ref</th>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Verified At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="p-4 font-mono">{tx.reference}</td>
                  <td className="p-4 font-mono font-bold">
                    {tx.order.orderReference}
                  </td>
                  <td className="p-4">{tx.order.customerName}</td>
                  <td className="p-4 font-mono font-semibold">
                    {formatAdminNgn(tx.amount)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                        tx.status === "SUCCEEDED"
                          ? "bg-[#0B0B0C] text-white"
                          : tx.status === "FAILED" || tx.status === "ABANDONED"
                          ? "bg-[#D90429] text-white"
                          : "bg-[#F5F5F6] text-[#0B0B0C]"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-[#52525B]">
                    {tx.verifiedAt
                      ? new Date(tx.verifiedAt).toLocaleString()
                      : "Pending"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {unpaidOrders.length > 0 && (
          <div className="border border-[#D90429] bg-white p-6">
            <h2 className="font-display text-base font-bold uppercase text-[#D90429] mb-3">
              Unpaid / Pending Orders ({unpaidOrders.length})
            </h2>
            <ul className="divide-y divide-[#E5E5E7] text-xs">
              {unpaidOrders.map((o) => (
                <li key={o.id} className="py-2.5 flex justify-between">
                  <span className="font-mono font-semibold">
                    {o.orderReference} — {o.customerName} ({o.customerEmail})
                  </span>
                  <span className="font-mono">
                    {formatAdminNgn(o.totalAmount)} · {o.paymentStatus}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
