"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function SandboxPayInner() {
  const router = useRouter();
  const params = useSearchParams();
  const ref = params.get("ref") || "";
  const order = params.get("order") || "";
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const triggerWebhook = async (event: string) => {
    setProcessing(true);
    setError(null);
    try {
      const res = await fetch("/api/webhooks/bachs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event,
          data: {
            id: ref,
            session_id: ref,
            metadata: { order_reference: order },
          },
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Payment simulation failed");
        setProcessing(false);
        return;
      }

      if (event === "collection.succeeded") {
        router.push(`/order-confirmation?order=${encodeURIComponent(order)}`);
      } else {
        router.push(`/checkout?failed=1&order=${encodeURIComponent(order)}`);
      }
    } catch {
      setError("Network error during payment simulation");
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md border border-[#27272A] bg-[#161618] p-8">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 bg-[#D90429]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
            BACHS.IO SANDBOX CHECKOUT
          </span>
        </div>

        <h1 className="mt-4 font-display text-2xl font-extrabold uppercase">
          KANTO LUXURY WEARS
        </h1>
        <p className="mt-2 text-xs text-[#A1A1AA]">
          Local sandbox simulator (active when <code className="text-white">BACHS_API_KEY</code> is unset).
          Choose an outcome to test server-side webhook verification and inventory deduction.
        </p>

        <div className="mt-6 border border-[#27272A] bg-[#0B0B0C] p-4 font-mono text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[#71717A]">Order Reference</span>
            <span>{order || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#71717A]">Session Ref</span>
            <span className="truncate max-w-[180px]">{ref || "—"}</span>
          </div>
        </div>

        {error && (
          <p className="mt-4 border border-[#D90429] bg-[#D90429]/10 p-3 font-mono text-xs text-[#D90429]">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={processing}
            onClick={() => triggerWebhook("collection.succeeded")}
            className="w-full bg-[#D90429] py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#B00320] disabled:opacity-50"
          >
            {processing ? "Verifying..." : "Simulate Successful Payment"}
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={() => triggerWebhook("collection.failed")}
            className="w-full border border-[#27272A] bg-transparent py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#A1A1AA] hover:border-white hover:text-white disabled:opacity-50"
          >
            Simulate Failed Payment
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SandboxPayPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0B0C]" />}>
      <SandboxPayInner />
    </Suspense>
  );
}
