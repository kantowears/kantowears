"use client";

import React from "react";
import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0B0C] text-white px-6 text-center">
      <div className="max-w-md border border-[#27272A] bg-[#161618] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 bg-[#D90429]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A1A1AA]">
            OFFLINE MODE // NO SIGNAL
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
          Connection Lost.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
          You are currently offline. Reconnect to browse Drop 04, check live
          inventory, or complete your order.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-[#D90429] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#B00320] transition-colors"
          >
            Retry Connection
          </button>
          <Link
            href="/"
            className="border border-[#27272A] px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-white hover:border-white transition-colors"
          >
            Cached Home
          </Link>
        </div>
      </div>
    </div>
  );
}
