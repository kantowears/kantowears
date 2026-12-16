import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccessDenied } from "@/components/admin/AccessDenied";
import {
  AdminPaymentRow,
  PaymentsMonitor,
} from "@/components/admin/PaymentsMonitor";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import {
  computePaymentAnalytics,
  normalizePaymentStatus,
} from "@/lib/payment-monitoring";
import { expireAbandonedPayments } from "@/lib/payment-service";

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

  await expireAbandonedPayments();

  const pageSize = 20;

  const [allForAnalytics, totalCount, rows] = await Promise.all([
    prisma.paymentTransaction.findMany({
      select: {
        status: true,
        amount: true,
        refundedAmount: true,
        verifiedAt: true,
      },
    }),
    prisma.paymentTransaction.count(),
    prisma.paymentTransaction.findMany({
      include: {
        order: {
          select: {
            id: true,
            orderReference: true,
            customerName: true,
            customerEmail: true,
            customerPhone: true,
            status: true,
            paymentStatus: true,
            totalAmount: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
        },
        refunds: {
          orderBy: { refundedAt: "desc" },
        },
      },
      orderBy: { initiatedAt: "desc" },
      take: pageSize,
    }),
  ]);

  const initialTransactions: AdminPaymentRow[] = rows.map((tx) => ({
    ...tx,
    status: normalizePaymentStatus(tx.status),
    customerName: tx.customerName || tx.order?.customerName || "Unknown",
    customerEmail: tx.customerEmail || tx.order?.customerEmail || "",
    customerPhone: tx.customerPhone || tx.order?.customerPhone || "",
    orderReference: tx.orderReference || tx.order?.orderReference || null,
  }));

  const initialAnalytics = computePaymentAnalytics(allForAnalytics);

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <PaymentsMonitor
        initialTransactions={initialTransactions}
        initialAnalytics={initialAnalytics}
        initialPagination={{
          page: 1,
          pageSize,
          totalCount,
          totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
        }}
      />
    </AdminShell>
  );
}
