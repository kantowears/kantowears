"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, RefreshCw, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/context/CartContext";

type VerificationState = "verifying" | "verified" | "pending" | "failed";

function PaymentVerificationInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { clearCart } = useCart();

  const orderReference = params.get("order") || "";
  const paymentReference =
    params.get("ref") || params.get("reference") || params.get("trxref") || "";
  const gateway = (params.get("gateway") || "PAYSTACK").toUpperCase();

  const [state, setState] = useState<VerificationState>("verifying");
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [checkingAgain, setCheckingAgain] = useState(false);
  const hasAutoVerifiedRef = useRef(false);
  const inFlightRef = useRef(false);

  const verifyPayment = useCallback(async () => {
    if (!paymentReference) {
      setState("failed");
      setError("Missing payment reference in callback URL.");
      return;
    }

    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setError(null);

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderReference: orderReference || undefined,
          paymentReference,
          gateway,
        }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        status?: string;
        confirmationUrl?: string;
        error?: string;
      };

      if (res.ok && data.verified && data.confirmationUrl) {
        setState("verified");
        clearCart();
        router.push(data.confirmationUrl);
        return;
      }

      if (res.status === 202 || data.status === "pending") {
        setState("pending");
        setError(
          data.error ||
            "Your payment is still being confirmed by Paystack. Please check again in a moment."
        );
        return;
      }

      setState("failed");
      setError(
        data.error ||
          "Payment was not confirmed by Paystack. Your order has not been marked as paid and inventory was not deducted."
      );
    } catch {
      setState("failed");
      setError(
        "Network error while verifying payment with the server. If you were debited, please click 'Check Payment Status Again'."
      );
    } finally {
      inFlightRef.current = false;
      setCheckingAgain(false);
    }
  }, [clearCart, gateway, orderReference, paymentReference, router]);

  useEffect(() => {
    if (hasAutoVerifiedRef.current) return;
    hasAutoVerifiedRef.current = true;
    verifyPayment();
  }, [verifyPayment]);

  const handleCheckAgain = async () => {
    setCheckingAgain(true);
    setState("verifying");
    await verifyPayment();
  };

  const handleRetryPayment = async () => {
    if (!orderReference || retrying) return;
    setRetrying(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderReference }),
      });
      const data = (await res.json()) as {
        authorizationUrl?: string;
        confirmationUrl?: string;
        alreadyPaid?: boolean;
        error?: string;
      };

      if (data.alreadyPaid && data.confirmationUrl) {
        clearCart();
        router.push(data.confirmationUrl);
        return;
      }

      if (!res.ok || !data.authorizationUrl) {
        setError(data.error || "Unable to start a new Paystack payment session.");
        setRetrying(false);
        return;
      }

      window.location.href = data.authorizationUrl;
    } catch {
      setError("Network error while initializing retry payment.");
      setRetrying(false);
    }
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-[640px] px-4 sm:px-8 py-14">
      <div className="border border-[#0B0B0C] bg-white p-6 sm:p-10 space-y-6">
        <div className="border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              PAYSTACK PAYMENT VERIFICATION // {gateway}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold uppercase">
            {state === "verifying"
              ? "Verifying Payment..."
              : state === "verified"
              ? "Payment Confirmed"
              : state === "pending"
              ? "Payment Pending"
              : "Payment Not Confirmed"}
          </h1>
          <p className="mt-1 text-xs text-[#52525B]">
            We verify every transaction directly with Paystack on our servers before confirming your order.
          </p>
        </div>

        <div className="bg-[#F5F5F6] border border-[#E5E5E7] p-4 font-mono text-xs space-y-1.5">
          <p>
            <span className="text-[#52525B]">Order Reference:</span>{" "}
            <strong>{orderReference || "N/A"}</strong>
          </p>
          <p>
            <span className="text-[#52525B]">Payment Reference:</span>{" "}
            <strong>{paymentReference || "N/A"}</strong>
          </p>
          <p>
            <span className="text-[#52525B]">Gateway:</span>{" "}
            <strong>{gateway}</strong>
          </p>
        </div>

        {state === "verifying" && (
          <div className="flex items-center gap-3 border border-[#E5E5E7] bg-[#F5F5F6] p-4 font-mono text-xs text-[#0B0B0C]">
            <RefreshCw className="h-4 w-4 animate-spin text-[#D90429] shrink-0" />
            <span>Confirming transaction status with Paystack. Please do not close this window...</span>
          </div>
        )}

        {state === "verified" && (
          <div className="flex items-center gap-3 border border-[#0B0B0C] bg-[#F5F5F6] p-4 font-mono text-xs text-[#0B0B0C]">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Payment verified! Redirecting you to your order confirmation...</span>
          </div>
        )}

        {state === "pending" && (
          <div className="flex items-start gap-3 border border-amber-500 bg-amber-50 p-4 font-mono text-xs text-amber-900">
            <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {state === "failed" && error && (
          <div className="flex items-start gap-3 border border-[#D90429] bg-[#D90429]/5 p-4 font-mono text-xs text-[#D90429]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {(state === "pending" || state === "failed") && (
          <div className="space-y-3">
            {orderReference && (
              <button
                type="button"
                disabled={retrying || checkingAgain}
                onClick={handleRetryPayment}
                className="w-full bg-[#0B0B0C] py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors disabled:opacity-50"
              >
                {retrying ? "Redirecting to Paystack..." : "Retry Payment with Paystack →"}
              </button>
            )}

            <button
              type="button"
              disabled={checkingAgain || retrying || !paymentReference}
              onClick={handleCheckAgain}
              className="w-full border border-[#0B0B0C] py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#0B0B0C] hover:bg-[#F5F5F6] transition-colors disabled:opacity-50"
            >
              {checkingAgain ? "Checking Status..." : "Check Payment Status Again"}
            </button>
          </div>
        )}

        <div className="pt-2 text-center">
          <Link
            href="/checkout"
            className="font-mono text-[11px] uppercase underline text-[#52525B] hover:text-[#0B0B0C]"
          >
            ← Return to Checkout
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPaymentPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />
      <Suspense fallback={<div className="flex-1" />}>
        <PaymentVerificationInner />
      </Suspense>
      <Footer />
    </div>
  );
}
