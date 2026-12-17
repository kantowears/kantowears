"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { formatAdminNgn } from "@/lib/currency";
import {
  formatPaymentStatus,
  PaymentAnalyticsSummary,
  PaymentStatus,
} from "@/lib/payment-monitoring";

export interface PaymentStatusHistoryItem {
  id: string;
  status: string;
  gatewayStatus: string | null;
  note: string | null;
  changedBy: string;
  createdAt: string | Date;
}

export interface PaymentRefundItem {
  id: string;
  amount: number;
  reason: string;
  restocked: boolean;
  status: string;
  processedBy: string;
  refundedAt: string | Date;
}

export interface AdminPaymentRow {
  id: string;
  orderId: string | null;
  orderReference: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  provider: string;
  reference: string;
  amount: number;
  gatewayFee: number;
  netAmount: number;
  refundedAmount: number;
  currency: string;
  paymentMethod: string | null;
  status: PaymentStatus;
  gatewayStatus: string | null;
  failureReason: string | null;
  initiatedAt: string | Date;
  expiresAt: string | Date | null;
  verifiedAt: string | Date | null;
  completedAt: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  order: {
    id: string;
    orderReference: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
  } | null;
  statusHistory: PaymentStatusHistoryItem[];
  refunds: PaymentRefundItem[];
}

interface PaginationState {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

const STATUS_FILTER_TABS: Array<{ value: string; label: string }> = [
  { value: "ALL", label: "All Payments" },
  { value: "SUCCESSFUL", label: "Successful" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "ABANDONED", label: "Abandoned" },
  { value: "DECLINED", label: "Declined" },
  { value: "FAILED", label: "Failed" },
  { value: "REFUNDED", label: "Refunded" },
  { value: "PARTIALLY_REFUNDED", label: "Partially Refunded" },
];

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "SUCCESSFUL":
      return "bg-[#181A1F] text-white";
    case "PENDING":
      return "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40";
    case "PROCESSING":
      return "bg-[#DBEAFE] text-[#1E40AF] border border-[#3B82F6]/40";
    case "ABANDONED":
      return "bg-[#F2F4F8] text-[#525866] border border-[#DCE1EA]";
    case "DECLINED":
    case "FAILED":
      return "bg-[#9E1B24] text-white";
    case "REFUNDED":
      return "bg-[#3F3F46] text-white";
    case "PARTIALLY_REFUNDED":
      return "bg-[#F3E8FF] text-[#6B21A8] border border-[#A855F7]/40";
    default:
      return "bg-[#F2F4F8] text-[#181A1F]";
  }
}

export function PaymentsMonitor({
  initialTransactions,
  initialAnalytics,
  initialPagination,
  initialLastUpdatedAt = "",
  initialError = null,
}: {
  initialTransactions: AdminPaymentRow[];
  initialAnalytics: PaymentAnalyticsSummary;
  initialPagination: PaginationState;
  initialLastUpdatedAt?: string;
  initialError?: string | null;
}) {
  const [transactions, setTransactions] =
    useState<AdminPaymentRow[]>(initialTransactions);
  const [analytics, setAnalytics] =
    useState<PaymentAnalyticsSummary>(initialAnalytics);
  const [pagination, setPagination] =
    useState<PaginationState>(initialPagination);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] =
    useState<string>(initialLastUpdatedAt);

  const [selectedTx, setSelectedTx] = useState<AdminPaymentRow | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(initialError);
  const isFirstMount = useRef(true);

  // Refund form state inside details modal
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [processAtGateway, setProcessAtGateway] = useState(false);
  const [refunding, setRefunding] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchPayments = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("status", statusFilter);
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (fromDate) params.set("from", fromDate);
        if (toDate) params.set("to", toDate);
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("pageSize", String(pagination.pageSize));

        const res = await fetch(`/api/admin/payments?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!silent) {
            const errData = (await res.json().catch(() => ({}))) as {
              error?: string;
            };
            setActionError(
              errData.error || `Failed to load payments (HTTP ${res.status}).`
            );
          }
          return;
        }
        const data = (await res.json()) as {
          transactions: AdminPaymentRow[];
          pagination: PaginationState;
          analytics: PaymentAnalyticsSummary;
          lastUpdatedAt: string;
        };

        if (!silent) setActionError(null);
        setTransactions(data.transactions);
        setPagination(data.pagination);
        setAnalytics(data.analytics);
        setLastUpdatedAt(data.lastUpdatedAt);

        // Keep selectedTx synchronized with live updates
        setSelectedTx((prev) => {
          if (!prev) return null;
          const updated = data.transactions.find((t) => t.id === prev.id);
          return updated ?? prev;
        });
      } catch {
        if (!silent) {
          setActionError("Network error while loading payment records.");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [
      statusFilter,
      debouncedSearch,
      fromDate,
      toDate,
      sort,
      page,
      pagination.pageSize,
    ]
  );

  // Fetch when filters/page change (skip initial mount since SSR already loaded)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    fetchPayments();
  }, [fetchPayments]);

  // Automatic background polling for real-time payment updates
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchPayments(true);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchPayments]);

  const openDetails = async (tx: AdminPaymentRow) => {
    setSelectedTx(tx);
    setShowRefundForm(false);
    setActionMessage(null);
    setActionError(null);
    const remaining = Math.max(0, tx.amount - (tx.refundedAmount || 0));
    setRefundAmount(remaining.toFixed(2));
    setRefundReason("");

    // Fetch latest full details including order items
    try {
      const res = await fetch(`/api/admin/payments/${tx.id}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { transaction: AdminPaymentRow };
        setSelectedTx(data.transaction);
      }
    } catch {
      // Keep existing row data if detail refresh fails
    }
  };

  const handleVerify = async (tx: AdminPaymentRow) => {
    setVerifyingId(tx.id);
    setActionMessage(null);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/payments/${tx.id}/verify`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        verified?: boolean;
        status?: string;
        reason?: string;
        error?: string;
      };
      if (!res.ok) {
        setActionError(data.error || "Verification request failed.");
      } else if (data.verified) {
        setActionMessage(`Payment ${tx.reference} verified as Successful.`);
      } else {
        setActionMessage(
          `Gateway returned ${data.status || "unverified"}${
            data.reason ? `: ${data.reason}` : ""
          }`
        );
      }
      await fetchPayments(true);
      if (selectedTx?.id === tx.id) {
        const detailRes = await fetch(`/api/admin/payments/${tx.id}`, {
          cache: "no-store",
        });
        if (detailRes.ok) {
          const detailData = (await detailRes.json()) as {
            transaction: AdminPaymentRow;
          };
          setSelectedTx(detailData.transaction);
        }
      }
    } catch {
      setActionError("Network error while verifying transaction.");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTx) return;
    setRefunding(true);
    setActionMessage(null);
    setActionError(null);

    try {
      const res = await fetch(`/api/admin/payments/${selectedTx.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(refundAmount),
          reason: refundReason,
          processAtGateway,
        }),
      });
      const data = (await res.json()) as {
        transaction?: AdminPaymentRow;
        error?: string;
      };
      if (!res.ok) {
        setActionError(data.error || "Failed to process refund.");
        setRefunding(false);
        return;
      }

      setActionMessage("Refund recorded and payment history updated.");
      setShowRefundForm(false);
      setRefundReason("");
      await fetchPayments(true);
      if (data.transaction) {
        setSelectedTx((prev) =>
          prev
            ? {
                ...prev,
                ...data.transaction,
                status: data.transaction!.status,
              }
            : null
        );
      }
    } catch {
      setActionError("Network error while processing refund.");
    } finally {
      setRefunding(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter("ALL");
    setSearch("");
    setDebouncedSearch("");
    setFromDate("");
    setToDate("");
    setSort("newest");
    setPage(1);
  };

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    Boolean(search) ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    sort !== "newest";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9E1B24]">
            CENTRALIZED PAYMENT MONITORING
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase mt-1">
            Payments &amp; Attempts
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Real-time visibility into every checkout attempt, gateway verification,
            decline, abandonment, and refund.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-2 border font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
              autoRefresh
                ? "border-[#181A1F] bg-white text-[#181A1F]"
                : "border-[#DCE1EA] bg-[#F2F4F8] text-[#525866]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                autoRefresh ? "bg-emerald-500 animate-pulse" : "bg-[#71717A]"
              }`}
            />
            {autoRefresh ? "Live Auto-Update ON" : "Auto-Update Paused"}
          </button>

          <button
            type="button"
            onClick={() => fetchPayments()}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#181A1F] text-white px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-[#9E1B24] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Analytics KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Total Attempts
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#181A1F]">
            {analytics.totalAttempts}
          </p>
        </div>

        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Successful
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#181A1F]">
            {analytics.successfulPayments}
          </p>
        </div>

        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Pending
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#92400E]">
            {analytics.pendingPayments}
          </p>
          {analytics.processingPayments > 0 && (
            <p className="font-mono text-[9px] text-[#525866] mt-0.5">
              {analytics.processingPayments} processing
            </p>
          )}
        </div>

        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Abandoned
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#525866]">
            {analytics.abandonedPayments}
          </p>
        </div>

        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Failed / Declined
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#9E1B24]">
            {analytics.failedAndDeclinedPayments}
          </p>
        </div>

        <div className="bg-[#181A1F] text-white border border-[#181A1F] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            Collected Revenue
          </p>
          <p className="mt-2 font-display text-xl font-extrabold">
            {formatAdminNgn(analytics.totalCollectedRevenue)}
          </p>
          <p className="font-mono text-[9px] text-[#A1A1AA] mt-0.5">
            Verified net of refunds
          </p>
        </div>

        <div className="bg-white border border-[#DCE1EA] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
            Total Refunded
          </p>
          <p className="mt-2 font-display text-xl font-extrabold text-[#9E1B24]">
            {formatAdminNgn(analytics.totalRefundedAmount)}
          </p>
        </div>
      </div>

      {/* Action Feedback */}
      {(actionMessage || actionError) && !selectedTx && (
        <div
          className={`border p-3 font-mono text-xs flex items-center justify-between ${
            actionError
              ? "border-[#9E1B24] bg-[#9E1B24]/5 text-[#9E1B24]"
              : "border-[#181A1F] bg-white text-[#181A1F]"
          }`}
        >
          <span>{actionError || actionMessage}</span>
          <button
            type="button"
            onClick={() => {
              setActionMessage(null);
              setActionError(null);
            }}
            className="p-1"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                active
                  ? "bg-[#181A1F] text-white border-[#181A1F]"
                  : "bg-white text-[#525866] border-[#DCE1EA] hover:border-[#181A1F] hover:text-[#181A1F]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search, Date Range, Sort */}
      <div className="bg-white border border-[#DCE1EA] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Customer name, email, payment ref, or order ID..."
              className="w-full border border-[#DCE1EA] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#181A1F]"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="w-full border border-[#DCE1EA] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#181A1F]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="w-full border border-[#DCE1EA] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#181A1F]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
            Sort Order
          </label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value === "oldest" ? "oldest" : "newest");
              setPage(1);
            }}
            className="w-full border border-[#DCE1EA] px-3 py-2 text-xs font-mono bg-white focus:outline-none focus:border-[#181A1F]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <div className="md:col-span-1">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="w-full border border-[#DCE1EA] px-2 py-2 font-mono text-[10px] uppercase text-[#525866] hover:border-[#9E1B24] hover:text-[#9E1B24]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-3.5">Transaction Ref</th>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5">Gateway</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date &amp; Time</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {transactions.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="p-10 text-center font-mono text-xs text-[#525866]"
                >
                  No payment attempts match your current filters.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#F9FAFC]">
                  <td className="p-3.5 font-mono text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => openDetails(tx)}
                      className="text-left hover:text-[#9E1B24] underline decoration-[#DCE1EA] underline-offset-4"
                    >
                      {tx.reference}
                    </button>
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">
                    {tx.orderReference ? (
                      <Link
                        href={`/admin/orders?search=${encodeURIComponent(
                          tx.orderReference
                        )}`}
                        className="inline-flex items-center gap-1 font-bold text-[#181A1F] hover:text-[#9E1B24]"
                      >
                        {tx.orderReference}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    ) : (
                      <span className="text-[#71717A]">—</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-[#181A1F]">
                      {tx.customerName}
                    </p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {tx.customerEmail}
                    </p>
                  </td>
                  <td className="p-3.5 font-mono font-semibold">
                    <p>{formatAdminNgn(tx.amount)}</p>
                    {tx.refundedAmount > 0 && (
                      <p className="text-[10px] text-[#9E1B24]">
                        -{formatAdminNgn(tx.refundedAmount)} refunded
                      </p>
                    )}
                  </td>
                  <td className="p-3.5 font-mono text-[11px] uppercase text-[#525866]">
                    {tx.paymentMethod || "—"}
                  </td>
                  <td className="p-3.5 font-mono text-[11px] uppercase">
                    {tx.provider}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 font-mono text-[10px] uppercase whitespace-nowrap ${getStatusBadgeClass(
                        tx.status
                      )}`}
                    >
                      {formatPaymentStatus(tx.status)}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[11px] text-[#525866] whitespace-nowrap">
                    {new Date(tx.initiatedAt || tx.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openDetails(tx)}
                      className="border border-[#DCE1EA] px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#181A1F]"
                    >
                      Details
                    </button>
                    {(tx.status === "PENDING" || tx.status === "PROCESSING") && (
                      <button
                        type="button"
                        disabled={verifyingId === tx.id}
                        onClick={() => handleVerify(tx)}
                        className="bg-[#181A1F] text-white px-2.5 py-1 font-mono text-[10px] uppercase hover:bg-[#9E1B24] disabled:opacity-50"
                      >
                        {verifyingId === tx.id ? "..." : "Verify"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Sync Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#525866]">
        <p>
          Showing page {pagination.page} of {pagination.totalPages} (
          {pagination.totalCount} records) · Last synced{" "}
          {new Date(lastUpdatedAt).toLocaleTimeString()}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="border border-[#DCE1EA] bg-white px-3 py-1.5 uppercase text-[10px] hover:border-[#181A1F] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() =>
              setPage((p) => Math.min(pagination.totalPages, p + 1))
            }
            className="border border-[#DCE1EA] bg-white px-3 py-1.5 uppercase text-[10px] hover:border-[#181A1F] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Payment Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Payment Transaction Details"
        >
          <div className="w-full max-w-2xl bg-white h-full overflow-y-auto p-6 sm:p-8 space-y-6 border-l border-[#181A1F]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DCE1EA] pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                  PAYMENT RECORD DETAILS
                </span>
                <h2 className="font-mono text-lg font-bold mt-1">
                  {selectedTx.reference}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 font-mono text-[10px] uppercase ${getStatusBadgeClass(
                      selectedTx.status
                    )}`}
                  >
                    {formatPaymentStatus(selectedTx.status)}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#525866]">
                    {selectedTx.provider}
                    {selectedTx.paymentMethod
                      ? ` · ${selectedTx.paymentMethod}`
                      : ""}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="p-2 border border-[#DCE1EA] hover:border-[#181A1F]"
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(actionMessage || actionError) && (
              <div
                className={`border p-3 font-mono text-xs ${
                  actionError
                    ? "border-[#9E1B24] bg-[#9E1B24]/5 text-[#9E1B24]"
                    : "border-[#181A1F] bg-[#F2F4F8] text-[#181A1F]"
                }`}
              >
                {actionError || actionMessage}
              </div>
            )}

            {selectedTx.failureReason && (
              <div className="border border-[#9E1B24] bg-[#9E1B24]/5 p-4 flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-[#9E1B24] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] font-semibold">
                    Failure / Decline Reason
                  </p>
                  <p className="mt-1 text-[#181A1F]">
                    {selectedTx.failureReason}
                  </p>
                </div>
              </div>
            )}

            {/* Customer & Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#DCE1EA] p-4 space-y-1.5 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
                  Customer Information
                </p>
                <p className="font-semibold text-[#181A1F]">
                  {selectedTx.customerName}
                </p>
                <p className="font-mono text-[11px] text-[#525866]">
                  {selectedTx.customerEmail}
                </p>
                {selectedTx.customerPhone && (
                  <p className="font-mono text-[11px] text-[#525866]">
                    {selectedTx.customerPhone}
                  </p>
                )}
              </div>

              <div className="border border-[#DCE1EA] p-4 space-y-1.5 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
                  Associated Order
                </p>
                {selectedTx.orderReference ? (
                  <>
                    <Link
                      href={`/admin/orders?search=${encodeURIComponent(
                        selectedTx.orderReference
                      )}`}
                      className="inline-flex items-center gap-1.5 font-mono font-bold text-[#9E1B24] hover:underline"
                    >
                      {selectedTx.orderReference}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    {selectedTx.order && (
                      <p className="font-mono text-[11px] text-[#525866]">
                        Order: {selectedTx.order.status} · Payment:{" "}
                        {selectedTx.order.paymentStatus}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[#71717A]">No linked order</p>
                )}
              </div>
            </div>

            {/* Financial & Gateway Breakdown */}
            <div className="border border-[#DCE1EA] p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Amount
                </p>
                <p className="font-mono font-bold mt-1">
                  {formatAdminNgn(selectedTx.amount)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Gateway Fee
                </p>
                <p className="font-mono mt-1">
                  {formatAdminNgn(selectedTx.gatewayFee)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Refunded
                </p>
                <p className="font-mono font-semibold text-[#9E1B24] mt-1">
                  {formatAdminNgn(selectedTx.refundedAmount || 0)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Gateway Status
                </p>
                <p className="font-mono uppercase mt-1">
                  {selectedTx.gatewayStatus || "—"}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              {(selectedTx.status === "PENDING" ||
                selectedTx.status === "PROCESSING" ||
                selectedTx.status === "ABANDONED") && (
                <button
                  type="button"
                  disabled={verifyingId === selectedTx.id}
                  onClick={() => handleVerify(selectedTx)}
                  className="inline-flex items-center gap-2 bg-[#181A1F] text-white px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-[#9E1B24] disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {verifyingId === selectedTx.id
                    ? "Verifying..."
                    : "Re-Verify with Gateway"}
                </button>
              )}

              {(selectedTx.status === "SUCCESSFUL" ||
                selectedTx.status === "PARTIALLY_REFUNDED") && (
                <button
                  type="button"
                  onClick={() => setShowRefundForm((v) => !v)}
                  className="inline-flex items-center gap-2 border border-[#9E1B24] text-[#9E1B24] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-[#9E1B24] hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {showRefundForm ? "Cancel Refund" : "Issue Refund"}
                </button>
              )}
            </div>

            {/* Refund Form */}
            {showRefundForm && (
              <form
                onSubmit={handleRefundSubmit}
                className="border border-[#9E1B24] bg-[#F9FAFC] p-4 space-y-3"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] font-semibold">
                  Process Full or Partial Refund
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                      Amount (NGN)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={Math.max(
                        0.01,
                        selectedTx.amount - (selectedTx.refundedAmount || 0)
                      )}
                      required
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      className="w-full border border-[#DCE1EA] bg-white px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                      Reason
                    </label>
                    <input
                      type="text"
                      required
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      placeholder="Customer request, out of stock, etc."
                      className="w-full border border-[#DCE1EA] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                {selectedTx.provider === "PAYSTACK" && (
                  <label className="flex items-center gap-2 text-xs font-mono text-[#525866]">
                    <input
                      type="checkbox"
                      checked={processAtGateway}
                      onChange={(e) => setProcessAtGateway(e.target.checked)}
                    />
                    Also initiate refund via Paystack API (when live key is set)
                  </label>
                )}
                <button
                  type="submit"
                  disabled={refunding}
                  className="bg-[#9E1B24] text-white px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] disabled:opacity-50"
                >
                  {refunding ? "Processing Refund..." : "Confirm Refund"}
                </button>
              </form>
            )}

            {/* Transaction Timeline */}
            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
                Transaction Timeline ({selectedTx.statusHistory.length})
              </p>
              {selectedTx.statusHistory.length === 0 ? (
                <p className="text-xs text-[#71717A] font-mono">
                  Initiated {new Date(selectedTx.initiatedAt).toLocaleString()}
                </p>
              ) : (
                <div className="border border-[#DCE1EA] divide-y divide-[#DCE1EA]">
                  {selectedTx.statusHistory.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        {ev.status === "SUCCESSFUL" ? (
                          <CheckCircle2 className="h-4 w-4 text-[#181A1F] shrink-0 mt-0.5" />
                        ) : ev.status === "FAILED" || ev.status === "DECLINED" ? (
                          <XCircle className="h-4 w-4 text-[#9E1B24] shrink-0 mt-0.5" />
                        ) : ev.status === "REFUNDED" ||
                          ev.status === "PARTIALLY_REFUNDED" ? (
                          <CreditCard className="h-4 w-4 text-[#6B21A8] shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="h-4 w-4 text-[#525866] shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-mono text-[11px] font-semibold">
                            {formatPaymentStatus(ev.status)}
                            {ev.gatewayStatus ? ` (${ev.gatewayStatus})` : ""}
                          </p>
                          {ev.note && (
                            <p className="text-[#525866] mt-0.5">{ev.note}</p>
                          )}
                          <p className="font-mono text-[10px] text-[#71717A] mt-0.5">
                            By {ev.changedBy}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-[#525866] whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Refund History */}
            {selectedTx.refunds.length > 0 && (
              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
                  Refund History ({selectedTx.refunds.length})
                </p>
                <div className="border border-[#DCE1EA] divide-y divide-[#DCE1EA]">
                  {selectedTx.refunds.map((rf) => (
                    <div
                      key={rf.id}
                      className="p-3 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#9E1B24]">
                          {formatAdminNgn(rf.amount)} · {rf.status}
                        </p>
                        <p className="text-[#181A1F] mt-0.5">{rf.reason}</p>
                        <p className="font-mono text-[10px] text-[#71717A] mt-0.5">
                          Processed by {rf.processedBy}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-[#525866] whitespace-nowrap">
                        {new Date(rf.refundedAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
