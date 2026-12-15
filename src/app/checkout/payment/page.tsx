"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/context/CartContext";

function PaymentVerificationInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { clearCart } = useCart();

  const orderReference = params.get("order") || "";
  const paymentReference = params.get("ref") || "";
  const gateway = (params.get("gateway") || "PAYSTACK").toUpperCase();

  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (outcome: "success" | "failed") => {
    setVerifying(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderReference,
          paymentReference,
          gateway,
          sandboxOutcome: outcome,
        }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        confirmationUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.verified || !data.confirmationUrl) {
        setError(
          data.error ||
            "Payment was not confirmed by the gateway. Your order has not been recorded as paid and inventory was not deducted."
        );
        setVerifying(false);
        return;
      }

      clearCart();
      router.push(data.confirmationUrl);
    } catch {
      setError("Network error while verifying payment with backend.");
      setVerifying(false);
    }
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-[640px] px-4 sm:px-8 py-14">
      <div className="border border-[#0B0B0C] bg-white p-6 sm:p-10 space-y-6">
        <div className="border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              BACKEND PAYMENT VERIFICATION // {gateway}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold uppercase">
            Complete Payment
          </h1>
          <p className="mt-1 text-xs text-[#52525B]">
            Your order is reserved as pending. Inventory deduction, profit calculation, and receipt generation only happen after backend gateway verification succeeds.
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

        {error && (
          <div className="border border-[#D90429] bg-[#D90429]/5 p-4 font-mono text-xs text-[#D90429]">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={verifying || !orderReference || !paymentReference}
            onClick={() => handleVerify("success")}
            className="w-full bg-[#0B0B0C] py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors disabled:opacity-50"
          >
            {verifying ? "Verifying with Gateway..." : `Verify & Complete ${gateway} Payment →`}
          </button>

          <button
            type="button"
            disabled={verifying || !orderReference || !paymentReference}
            onClick={() => handleVerify("failed")}
            className="w-full border border-[#E5E5E7] py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#52525B] hover:border-[#D90429] hover:text-[#D90429] transition-colors disabled:opacity-50"
          >
            Simulate Declined / Cancelled Payment
          </button>
        </div>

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
