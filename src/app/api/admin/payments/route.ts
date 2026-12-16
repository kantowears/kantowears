import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import {
  computePaymentAnalytics,
  normalizePaymentStatus,
  PAYMENT_STATUSES,
} from "@/lib/payment-monitoring";
import { expireAbandonedPayments } from "@/lib/payment-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireAdminApi({ permission: "manage_orders" });
  if (error) return error;

  try {
    await expireAbandonedPayments();

    const sp = request.nextUrl.searchParams;
    const statusParam = (sp.get("status") || "ALL").trim().toUpperCase();
    const search = (sp.get("search") || "").trim();
    const fromParam = (sp.get("from") || "").trim();
    const toParam = (sp.get("to") || "").trim();
    const sortParam = (sp.get("sort") || "newest").trim().toLowerCase();
    const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number.parseInt(sp.get("pageSize") || "20", 10) || 20)
    );

    const where: Prisma.PaymentTransactionWhereInput = {};

    if (
      statusParam !== "ALL" &&
      (PAYMENT_STATUSES as readonly string[]).includes(statusParam)
    ) {
      if (statusParam === "SUCCESSFUL") {
        where.status = { in: ["SUCCESSFUL", "SUCCEEDED"] };
      } else {
        where.status = statusParam;
      }
    }

    if (search) {
      where.OR = [
        { reference: { contains: search, mode: "insensitive" } },
        { orderReference: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerEmail: { contains: search, mode: "insensitive" } },
        {
          order: {
            is: {
              OR: [
                { orderReference: { contains: search, mode: "insensitive" } },
                { customerName: { contains: search, mode: "insensitive" } },
                { customerEmail: { contains: search, mode: "insensitive" } },
              ],
            },
          },
        },
      ];
    }

    if (fromParam || toParam) {
      const initiatedAtFilter: Prisma.DateTimeFilter = {};
      if (fromParam) {
        const fromDate = new Date(fromParam);
        if (!Number.isNaN(fromDate.getTime())) {
          initiatedAtFilter.gte = fromDate;
        }
      }
      if (toParam) {
        const toDate = new Date(toParam);
        if (!Number.isNaN(toDate.getTime())) {
          toDate.setHours(23, 59, 59, 999);
          initiatedAtFilter.lte = toDate;
        }
      }
      if (initiatedAtFilter.gte || initiatedAtFilter.lte) {
        where.initiatedAt = initiatedAtFilter;
      }
    }

    const orderBy: Prisma.PaymentTransactionOrderByWithRelationInput = {
      initiatedAt: sortParam === "oldest" ? "asc" : "desc",
    };

    const [allForAnalytics, totalCount, rows] = await Promise.all([
      prisma.paymentTransaction.findMany({
        select: {
          status: true,
          amount: true,
          refundedAmount: true,
          verifiedAt: true,
        },
      }),
      prisma.paymentTransaction.count({ where }),
      prisma.paymentTransaction.findMany({
        where,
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
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    const transactions = rows.map((tx) => ({
      ...tx,
      status: normalizePaymentStatus(tx.status),
      customerName: tx.customerName || tx.order?.customerName || "Unknown",
      customerEmail: tx.customerEmail || tx.order?.customerEmail || "",
      customerPhone: tx.customerPhone || tx.order?.customerPhone || "",
      orderReference: tx.orderReference || tx.order?.orderReference || null,
    }));

    const analytics = computePaymentAnalytics(allForAnalytics);
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      analytics,
      lastUpdatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[GET /api/admin/payments]", err);
    return NextResponse.json(
      { error: "Failed to load payment records." },
      { status: 500 }
    );
  }
}
