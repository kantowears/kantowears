import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "view_analytics" })) {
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

  const [orders, rawProducts] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      include: { variations: { select: { stock: true } } },
    }),
  ]);

  const products = rawProducts.map((p) => {
    const totalStock = p.variations.reduce((s, v) => s + v.stock, 0);
    const unitPrice = p.discountPrice ?? p.price;
    return {
      id: p.id,
      name: p.name,
      sku: p.sku,
      totalStock,
      inventoryValue: totalStock * unitPrice,
    };
  });

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <AnalyticsView orders={orders} products={products} />
    </AdminShell>
  );
}
