import { prisma } from "@/lib/prisma";
import {
  computePaymentExpiry,
  getPaymentExpiryMinutes,
  isPaymentExpired,
  normalizePaymentStatus,
  PaymentStatus,
} from "@/lib/payment-monitoring";

/**
 * Marks any PENDING payment attempts whose checkout expiry window has elapsed as ABANDONED.
 * Never overwrites PROCESSING, SUCCESSFUL, DECLINED, FAILED, REFUNDED, or PARTIALLY_REFUNDED.
 */
export async function expireAbandonedPayments(now: Date = new Date()): Promise<number> {
  const expiryMinutes = getPaymentExpiryMinutes();
  const pending = await prisma.paymentTransaction.findMany({
    where: { status: "PENDING" },
    select: {
      id: true,
      status: true,
      initiatedAt: true,
      expiresAt: true,
    },
  });

  const expiredIds = pending
    .filter((tx) =>
      isPaymentExpired({
        status: tx.status,
        initiatedAt: tx.initiatedAt,
        expiresAt: tx.expiresAt,
        now,
        expiryMinutes,
      })
    )
    .map((tx) => tx.id);

  if (expiredIds.length === 0) return 0;

  await prisma.$transaction([
    prisma.paymentTransaction.updateMany({
      where: {
        id: { in: expiredIds },
        status: "PENDING",
      },
      data: {
        status: "ABANDONED",
        gatewayStatus: "abandoned",
        failureReason: `Checkout expired after ${expiryMinutes} minutes without completion.`,
        completedAt: now,
      },
    }),
    prisma.paymentStatusHistory.createMany({
      data: expiredIds.map((transactionId) => ({
        transactionId,
        status: "ABANDONED",
        gatewayStatus: "abandoned",
        note: `Marked ABANDONED after ${expiryMinutes}-minute checkout expiry window elapsed.`,
        changedBy: "EXPIRY_SWEEP",
      })),
    }),
  ]);

  return expiredIds.length;
}

/**
 * Updates a non-success payment attempt status (DECLINED, FAILED, PROCESSING, ABANDONED)
 * with idempotent audit logging. Never overwrites a SUCCESSFUL, REFUNDED, or PARTIALLY_REFUNDED
 * transaction.
 */
export async function recordPaymentAttemptOutcome(params: {
  transactionId: string;
  status: PaymentStatus;
  gatewayStatus?: string;
  paymentMethod?: string;
  failureReason?: string;
  rawPayload?: string;
  changedBy: string;
  note?: string;
}) {
  const {
    transactionId,
    status,
    gatewayStatus,
    paymentMethod,
    failureReason,
    rawPayload,
    changedBy,
    note,
  } = params;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.paymentTransaction.findUnique({
      where: { id: transactionId },
    });
    if (!existing) return null;

    const current = normalizePaymentStatus(existing.status);
    if (
      current === "SUCCESSFUL" ||
      current === "REFUNDED" ||
      current === "PARTIALLY_REFUNDED"
    ) {
      return existing;
    }

    const isSameStatus =
      current === status &&
      (gatewayStatus ? existing.gatewayStatus === gatewayStatus : true);

    const isTerminalFailure =
      status === "DECLINED" || status === "FAILED" || status === "ABANDONED";

    return tx.paymentTransaction.update({
      where: { id: transactionId },
      data: {
        status,
        gatewayStatus: gatewayStatus ?? existing.gatewayStatus,
        paymentMethod: paymentMethod ?? existing.paymentMethod,
        failureReason: failureReason ?? existing.failureReason,
        rawPayload: rawPayload ?? existing.rawPayload,
        completedAt: isTerminalFailure
          ? existing.completedAt ?? new Date()
          : existing.completedAt,
        ...(isSameStatus
          ? {}
          : {
              statusHistory: {
                create: {
                  status,
                  gatewayStatus: gatewayStatus ?? null,
                  note:
                    note ||
                    failureReason ||
                    `Payment status updated to ${status}`,
                  changedBy,
                },
              },
            }),
      },
    });
  });
}

/**
 * Records a full or partial refund against a verified successful payment transaction,
 * preserving the original transaction record, creating a Refund & AccountingLedgerEntry,
 * and updating the linked Order's paymentStatus (and status on full refund).
 */
export async function recordPaymentRefund(params: {
  transactionId: string;
  amount: number;
  reason: string;
  processedBy: string;
  gatewayReference?: string;
}) {
  const { transactionId, amount, reason, processedBy, gatewayReference } = params;

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Refund amount must be greater than zero.");
  }

  return prisma.$transaction(async (tx) => {
    const paymentTx = await tx.paymentTransaction.findUnique({
      where: { id: transactionId },
      include: { order: true },
    });

    if (!paymentTx) {
      throw new Error("Payment transaction not found.");
    }

    const normalized = normalizePaymentStatus(paymentTx.status);
    if (normalized !== "SUCCESSFUL" && normalized !== "PARTIALLY_REFUNDED") {
      throw new Error(
        "Only successful or partially refunded transactions can be refunded."
      );
    }

    const remainingRefundable = Number(
      Math.max(0, paymentTx.amount - paymentTx.refundedAmount).toFixed(2)
    );
    if (amount > remainingRefundable + 0.01) {
      throw new Error(
        `Refund amount (${amount}) exceeds remaining refundable balance (${remainingRefundable}).`
      );
    }

    const newRefundedTotal = Number(
      Math.min(paymentTx.amount, paymentTx.refundedAmount + amount).toFixed(2)
    );
    const isFullRefund = newRefundedTotal + 0.01 >= paymentTx.amount;
    const nextStatus: PaymentStatus = isFullRefund
      ? "REFUNDED"
      : "PARTIALLY_REFUNDED";
    const now = new Date();

    const updatedTx = await tx.paymentTransaction.update({
      where: { id: paymentTx.id },
      data: {
        refundedAmount: newRefundedTotal,
        status: nextStatus,
        gatewayStatus: isFullRefund ? "reversed" : paymentTx.gatewayStatus,
        statusHistory: {
          create: {
            status: nextStatus,
            gatewayStatus: isFullRefund ? "reversed" : "partial_refund",
            note: `Refund of ${amount.toFixed(2)} ${paymentTx.currency} processed${
              gatewayReference ? ` (${gatewayReference})` : ""
            }: ${reason}`,
            changedBy: processedBy,
          },
        },
      },
      include: {
        statusHistory: { orderBy: { createdAt: "desc" } },
        refunds: { orderBy: { refundedAt: "desc" } },
      },
    });

    if (paymentTx.orderId && paymentTx.order) {
      await tx.refund.create({
        data: {
          orderId: paymentTx.orderId,
          orderReference: paymentTx.order.orderReference,
          paymentTransactionId: paymentTx.id,
          paymentReference: paymentTx.reference,
          amount,
          reason,
          restocked: false,
          processedBy,
          refundedAt: now,
        },
      });

      await tx.accountingLedgerEntry.create({
        data: {
          entryDate: now,
          type: "REFUND",
          category: "CUSTOMER_REFUND",
          reference: paymentTx.reference,
          orderId: paymentTx.orderId,
          debit: amount,
          credit: 0,
          netAmount: -amount,
          description: `${
            isFullRefund ? "Full" : "Partial"
          } refund for ${paymentTx.reference}: ${reason}`,
          createdBy: processedBy,
        },
      });

      await tx.order.update({
        where: { id: paymentTx.orderId },
        data: {
          paymentStatus: nextStatus,
          ...(isFullRefund ? { status: "REFUNDED" } : {}),
          statusHistory: {
            create: {
              status: isFullRefund ? "REFUNDED" : paymentTx.order.status,
              note: `${
                isFullRefund ? "Full" : "Partial"
              } payment refund (${amount.toFixed(2)}) on ${paymentTx.reference}: ${reason}`,
              changedBy: processedBy,
            },
          },
        },
      });
    }

    return updatedTx;
  });
}

export function buildInitialPaymentData(params: {
  orderId?: string | null;
  orderReference?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  provider: string;
  reference: string;
  amount: number;
  currency?: string;
  checkoutUrl?: string | null;
  note?: string;
  changedBy?: string;
}) {
  const now = new Date();
  const expiresAt = computePaymentExpiry(now);
  return {
    orderId: params.orderId ?? null,
    orderReference: params.orderReference ?? null,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    provider: params.provider,
    reference: params.reference,
    checkoutUrl: params.checkoutUrl ?? null,
    amount: params.amount,
    currency: params.currency ?? "NGN",
    status: "PENDING",
    initiatedAt: now,
    expiresAt,
    statusHistory: {
      create: {
        status: "PENDING",
        note: params.note || `Checkout payment attempt initiated (${params.provider})`,
        changedBy: params.changedBy || "CHECKOUT",
      },
    },
  };
}
