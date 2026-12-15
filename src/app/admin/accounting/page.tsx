import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccountingManager } from "@/components/admin/AccountingManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminAccountingPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "manage_accounting" })) {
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

  const [products, productionCosts, expenses, settlements, ledger] =
    await Promise.all([
      prisma.product.findMany({
        select: { id: true, name: true, sku: true, productionCost: true },
        orderBy: { name: "asc" },
      }),
      prisma.productionCostRecord.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.expense.findMany({
        orderBy: { expenseDate: "desc" },
        take: 100,
      }),
      prisma.settlement.findMany({
        orderBy: { settledAt: "desc" },
        take: 100,
      }),
      prisma.accountingLedgerEntry.findMany({
        orderBy: { entryDate: "desc" },
        take: 150,
      }),
    ]);

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <AccountingManager
        products={products}
        initialProductionCosts={productionCosts}
        initialExpenses={expenses}
        initialSettlements={settlements}
        initialLedger={ledger}
      />
    </AdminShell>
  );
}
