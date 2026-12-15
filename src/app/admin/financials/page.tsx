import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { FinancialReportsView } from "@/components/admin/FinancialReportsView";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { computeInvestorReport } from "@/lib/financials";

export const dynamic = "force-dynamic";

export default async function AdminFinancialsPage() {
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

  const [orders, expenses, refunds, settlements, products] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.expense.findMany({ orderBy: { expenseDate: "desc" } }),
    prisma.refund.findMany({ orderBy: { refundedAt: "desc" } }),
    prisma.settlement.findMany({ orderBy: { settledAt: "desc" } }),
    prisma.product.findMany({
      include: { variations: { select: { stock: true } } },
    }),
  ]);

  let inventoryValue = 0;
  let inventoryUnitsRemaining = 0;
  for (const p of products) {
    const unitPrice = p.discountPrice ?? p.price;
    for (const v of p.variations) {
      inventoryUnitsRemaining += v.stock;
      inventoryValue += v.stock * unitPrice;
    }
  }

  const report = computeInvestorReport({
    orders,
    expenses,
    refunds,
    settlements,
    inventoryValue,
    inventoryUnitsRemaining,
  });

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <FinancialReportsView report={report} />
    </AdminShell>
  );
}
