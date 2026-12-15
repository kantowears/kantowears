import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { hasPermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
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

  const orders = await prisma.order.findMany({
    include: {
      items: true,
      invoices: { orderBy: { createdAt: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const canManageInvoices = hasPermission(admin, "manage_invoices");

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <OrdersManager
        initialOrders={orders}
        canManageInvoices={canManageInvoices}
      />
    </AdminShell>
  );
}
