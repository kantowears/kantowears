import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { InventoryManager } from "@/components/admin/InventoryManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { getProductInventoryStatus } from "@/lib/inventory-metrics";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "manage_inventory" })) {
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

  const [variations, products, adjustments, storeConfig] = await Promise.all([
    prisma.productVariation.findMany({
      include: { product: { select: { id: true, name: true, sku: true } } },
      orderBy: [{ stock: "asc" }, { sku: "asc" }],
    }),
    prisma.product.findMany({
      include: {
        variations: { select: { stock: true, lowStockThreshold: true } },
      },
    }),
    prisma.inventoryAdjustment.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.storeConfig.findUnique({
      where: { id: "default" },
      select: { lowStockDefaultThreshold: true },
    }),
  ]);

  const defaultThreshold = storeConfig?.lowStockDefaultThreshold ?? 10;

  const summary = {
    totalUnits: variations.reduce((s, v) => s + v.stock, 0),
    inStockProducts: products.filter(
      (p) => getProductInventoryStatus(p.variations, defaultThreshold) === "IN_STOCK"
    ).length,
    lowStockProducts: products.filter(
      (p) => getProductInventoryStatus(p.variations, defaultThreshold) === "LOW_STOCK"
    ).length,
    outOfStockProducts: products.filter(
      (p) =>
        getProductInventoryStatus(p.variations, defaultThreshold) === "OUT_OF_STOCK"
    ).length,
  };

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <InventoryManager
        initialVariations={variations}
        initialAdjustments={adjustments}
        summary={summary}
        currentUserName={admin.name}
        currentUserEmail={admin.email}
        defaultThreshold={defaultThreshold}
      />
    </AdminShell>
  );
}
