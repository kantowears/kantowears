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

  try {
    await expireAbandonedPayments();
  } catch (err) {
    console.error("[AdminPaymentsPage] expireAbandonedPayments failed:", err);
  }

  const pageSize = 20;
  let initialTransactions: AdminPaymentRow[] = [];
  let totalCount = 0;
  let initialAnalytics = computePaymentAnalytics([]);
  let initialError: string | null = null;

  try {
    const [allForAnalytics, count, rows] = await Promise.all([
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

    totalCount = count;
    initialTransactions = rows.map((tx) => ({
      ...tx,
      status: normalizePaymentStatus(tx.status),
      customerName: tx.customerName || tx.order?.customerName || "Unknown",
      customerEmail: tx.customerEmail || tx.order?.customerEmail || "",
      customerPhone: tx.customerPhone || tx.order?.customerPhone || "",
      orderReference: tx.orderReference || tx.order?.orderReference || null,
    }));
    initialAnalytics = computePaymentAnalytics(allForAnalytics);
  } catch (err) {
    console.error("[AdminPaymentsPage] Failed to load payments:", err);
    initialError =
      "Unable to load payment records from the database. Click Refresh to try again.";
  }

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
        initialLastUpdatedAt={new Date().toISOString()}
        initialError={initialError}
      />
    </AdminShell>
  );
}
