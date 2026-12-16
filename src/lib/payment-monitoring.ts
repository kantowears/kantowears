export const PAYMENT_STATUSES = [
  "SUCCESSFUL",
  "PENDING",
  "ABANDONED",
  "DECLINED",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
  "PROCESSING",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  SUCCESSFUL: "Successful",
  PENDING: "Pending",
  ABANDONED: "Abandoned",
  DECLINED: "Declined",
  FAILED: "Failed",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partially Refunded",
  PROCESSING: "Processing",
};

export const DEFAULT_PAYMENT_EXPIRY_MINUTES = 30;

export function getPaymentExpiryMinutes(): number {
  const parsed = Number(process.env.PAYMENT_EXPIRY_MINUTES);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return DEFAULT_PAYMENT_EXPIRY_MINUTES;
}

export function normalizePaymentStatus(status: string | null | undefined): PaymentStatus {
  const upper = (status || "PENDING").trim().toUpperCase();
  if (upper === "SUCCEEDED" || upper === "SUCCESS") return "SUCCESSFUL";
  if (upper === "PARTIAL_REFUND" || upper === "PARTIALLY_REFUNDED") {
    return "PARTIALLY_REFUNDED";
  }
  if ((PAYMENT_STATUSES as readonly string[]).includes(upper)) {
    return upper as PaymentStatus;
  }
  return "PENDING";
}

export function formatPaymentStatus(status: string | null | undefined): string {
  const normalized = normalizePaymentStatus(status);
  return PAYMENT_STATUS_LABELS[normalized];
}

export function computePaymentExpiry(
  initiatedAt: Date,
  expiryMinutes: number = getPaymentExpiryMinutes()
): Date {
  return new Date(initiatedAt.getTime() + expiryMinutes * 60 * 1000);
}

/**
 * Only PENDING checkout attempts that have passed their expiry window are
 * classified as ABANDONED. PROCESSING, DECLINED, FAILED, SUCCESSFUL, REFUNDED,
 * and PARTIALLY_REFUNDED are never overwritten as ABANDONED.
 */
export function isPaymentExpired(params: {
  status: string;
  initiatedAt: Date | string;
  expiresAt?: Date | string | null;
  now?: Date;
  expiryMinutes?: number;
}): boolean {
  const normalized = normalizePaymentStatus(params.status);
  if (normalized !== "PENDING") return false;

  const now = params.now ?? new Date();
  const initiated =
    params.initiatedAt instanceof Date
      ? params.initiatedAt
      : new Date(params.initiatedAt);
  const expiry = params.expiresAt
    ? params.expiresAt instanceof Date
      ? params.expiresAt
      : new Date(params.expiresAt)
    : computePaymentExpiry(initiated, params.expiryMinutes);

  return now.getTime() > expiry.getTime();
}

const DECLINE_KEYWORDS = [
  "declined",
  "insufficient",
  "do not honor",
  "do not honour",
  "expired card",
  "card expired",
  "restricted card",
  "incorrect pin",
  "invalid pin",
  "authentication failed",
  "3ds",
  "rejected",
  "not permitted",
  "exceeds withdrawal",
  "cardholder",
];

/**
 * Maps verified Paystack transaction statuses and gateway responses to Kanto's
 * canonical payment statuses without collapsing declines/failures into abandoned.
 */
export function mapPaystackResponseToStatus(params: {
  gatewayStatus?: string | null;
  gatewayResponse?: string | null;
  message?: string | null;
}): { status: PaymentStatus; failureReason?: string } {
  const rawStatus = (params.gatewayStatus || "").trim().toLowerCase();
  const detail = (params.gatewayResponse || params.message || "").trim();
  const detailLower = detail.toLowerCase();

  if (rawStatus === "success") {
    return { status: "SUCCESSFUL" };
  }

  if (rawStatus === "pending" || rawStatus === "ongoing" || rawStatus === "queued") {
    return { status: "PROCESSING" };
  }

  if (rawStatus === "abandoned") {
    return {
      status: "ABANDONED",
      failureReason: detail || "Checkout was not completed before expiry.",
    };
  }

  if (rawStatus === "reversed") {
    return {
      status: "REFUNDED",
      failureReason: detail || "Transaction reversed by gateway.",
    };
  }

  if (rawStatus === "declined") {
    return {
      status: "DECLINED",
      failureReason: detail || "Payment declined by card issuer or bank.",
    };
  }

  if (rawStatus === "failed" || rawStatus === "error") {
    const isDecline = DECLINE_KEYWORDS.some((kw) => detailLower.includes(kw));
    return {
      status: isDecline ? "DECLINED" : "FAILED",
      failureReason: detail || "Payment attempt was unsuccessful.",
    };
  }

  // Fallback for unknown non-success gateway responses
  if (detailLower && DECLINE_KEYWORDS.some((kw) => detailLower.includes(kw))) {
    return { status: "DECLINED", failureReason: detail };
  }

  return {
    status: "FAILED",
    failureReason: detail || "Payment could not be confirmed by the gateway.",
  };
}

export interface PaymentAnalyticsInput {
  status: string;
  amount: number;
  refundedAmount?: number | null;
  verifiedAt?: Date | string | null;
}

export interface PaymentAnalyticsSummary {
  totalAttempts: number;
  successfulPayments: number;
  pendingPayments: number;
  processingPayments: number;
  abandonedPayments: number;
  failedPayments: number;
  declinedPayments: number;
  failedAndDeclinedPayments: number;
  refundedPayments: number;
  partiallyRefundedPayments: number;
  totalCollectedRevenue: number;
  totalRefundedAmount: number;
}

/**
 * Computes payment dashboard KPIs strictly from actual payment records.
 * Only verified successful collections contribute to collected revenue,
 * adjusted for any processed refunds.
 */
export function computePaymentAnalytics(
  transactions: PaymentAnalyticsInput[]
): PaymentAnalyticsSummary {
  let successfulPayments = 0;
  let pendingPayments = 0;
  let processingPayments = 0;
  let abandonedPayments = 0;
  let failedPayments = 0;
  let declinedPayments = 0;
  let refundedPayments = 0;
  let partiallyRefundedPayments = 0;
  let totalCollectedRevenue = 0;
  let totalRefundedAmount = 0;

  for (const tx of transactions) {
    const status = normalizePaymentStatus(tx.status);
    const amount = Number.isFinite(tx.amount) ? tx.amount : 0;
    const refunded = Number.isFinite(tx.refundedAmount ?? 0)
      ? Math.max(0, Number(tx.refundedAmount ?? 0))
      : 0;

    switch (status) {
      case "SUCCESSFUL":
        successfulPayments += 1;
        break;
      case "PENDING":
        pendingPayments += 1;
        break;
      case "PROCESSING":
        processingPayments += 1;
        break;
      case "ABANDONED":
        abandonedPayments += 1;
        break;
      case "FAILED":
        failedPayments += 1;
        break;
      case "DECLINED":
        declinedPayments += 1;
        break;
      case "REFUNDED":
        refundedPayments += 1;
        break;
      case "PARTIALLY_REFUNDED":
        partiallyRefundedPayments += 1;
        break;
    }

    const isVerifiedCollection =
      status === "SUCCESSFUL" ||
      status === "PARTIALLY_REFUNDED" ||
      status === "REFUNDED";

    if (isVerifiedCollection) {
      totalCollectedRevenue += Math.max(0, amount - refunded);
      totalRefundedAmount += refunded;
    }
  }

  return {
    totalAttempts: transactions.length,
    successfulPayments,
    pendingPayments: pendingPayments + processingPayments,
    processingPayments,
    abandonedPayments,
    failedPayments,
    declinedPayments,
    failedAndDeclinedPayments: failedPayments + declinedPayments,
    refundedPayments,
    partiallyRefundedPayments,
    totalCollectedRevenue: Number(totalCollectedRevenue.toFixed(2)),
    totalRefundedAmount: Number(totalRefundedAmount.toFixed(2)),
  };
}
