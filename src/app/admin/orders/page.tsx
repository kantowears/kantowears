import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const orders = await prisma.order.findMany({
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <OrdersManager initialOrders={orders} />
    </AdminShell>
  );
}
