import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
  });

  const customerMap = new Map<
    string,
    {
      email: string;
      name: string;
      phone: string;
      location: string;
      orderCount: number;
      totalSpent: number;
      lastOrderDate: Date;
    }
  >();

  for (const o of orders) {
    const key = o.customerEmail.toLowerCase();
    const existing = customerMap.get(key);
    const spent = o.paymentStatus === "PAID" ? o.totalAmount : 0;
    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent += spent;
    } else {
      customerMap.set(key, {
        email: o.customerEmail,
        name: o.customerName,
        phone: o.customerPhone,
        location: `${o.city}, ${o.state}`,
        orderCount: 1,
        totalSpent: spent,
        lastOrderDate: o.createdAt,
      });
    }
  }

  const customers = Array.from(customerMap.values());

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div className="border-b border-[#E5E5E7] pb-5">
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Customer Directory
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Guest checkout customer records aggregated from store orders.
          </p>
        </div>

        <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Location</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              {customers.map((c) => (
                <tr key={c.email}>
                  <td className="p-4">
                    <p className="font-semibold">{c.name}</p>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {c.email}
                    </p>
                  </td>
                  <td className="p-4 font-mono">{c.phone}</td>
                  <td className="p-4">{c.location}</td>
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
      </div>
    </AdminShell>
  );
}
