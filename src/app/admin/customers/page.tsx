import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { CustomersView, CustomerRecord } from "@/components/admin/CustomersView";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "view_customers" })) {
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

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const customerMap = new Map<string, CustomerRecord>();

  for (const o of orders) {
    const key = o.customerEmail.toLowerCase();
    const existing = customerMap.get(key);
    const spent =
      o.paymentStatus === "PAID" &&
      o.status !== "CANCELLED" &&
      o.status !== "REFUNDED"
        ? o.totalAmount
        : 0;

    const orderSummary = {
      id: o.id,
      orderReference: o.orderReference,
      totalAmount: o.totalAmount,
      status: o.status,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
      itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
    };

    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent += spent;
      existing.orders.push(orderSummary);
    } else {
      customerMap.set(key, {
        email: o.customerEmail,
        name: o.customerName,
        phone: o.customerPhone,
        deliveryAddress: o.busParkName
          ? `${o.busParkName} (${o.busParkCity || o.city}, ${o.busParkState || o.state})`
          : `${o.city}, ${o.state}`,
        orderCount: 1,
        totalSpent: spent,
        lastOrderDate: o.createdAt.toISOString(),
        orders: [orderSummary],
      });
    }
  }

  const customers = Array.from(customerMap.values());

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <CustomersView customers={customers} />
    </AdminShell>
  );
}
