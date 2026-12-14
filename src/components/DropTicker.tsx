"use client";

import React from "react";
import { useCurrency } from "@/context/CurrencyContext";

export function DropTicker() {
  const { formatPrice } = useCurrency();

  const tickerItems = [
    "DROP 04: CRIMSON MONOLITH",
    `COMPLIMENTARY SHIPPING OVER ${formatPrice(120)}`,
    "CURATED MENSWEAR DROPS",
    "DIRECT STUDIO DISPATCH",
  ];

  return (
    <div className="w-full overflow-hidden bg-[#0B0B0C] text-white border-y border-[#0B0B0C] py-2.5">
      <div className="animate-kanto-marquee">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0">
            {tickerItems.map((item, idx) => (
              <div
                key={`${dup}-${idx}`}
                className="flex items-center gap-6 px-6 text-[11px] font-mono uppercase tracking-[0.2em]"
              >
                <span>{item}</span>
                <span className="text-[#D90429] text-xs" aria-hidden="true">
                  ◆
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
