"use client";

import React, { useState } from "react";
import {
  CUBAN_WEAR_FABRIC_DETAILS,
  CUBAN_WEAR_HERITAGE,
  CUBAN_WEAR_SILHOUETTES,
  CUBAN_WEAR_STYLING_TIPS,
} from "@/data/cuban-wear-guide";

type GuideSectionId = "anatomy" | "fabrics" | "styling";

export function StylingGuideAccordion({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [openSection, setOpenSection] = useState<GuideSectionId | null>(null);

  const toggle = (id: GuideSectionId) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-[#E5E5E7] border-y border-[#E5E5E7]">
      {/* 1. The Anatomy of Cuban Wear */}
      <div>
        <button
          type="button"
          onClick={() => toggle("anatomy")}
          aria-expanded={openSection === "anatomy"}
          className="flex w-full items-center justify-between gap-4 py-3.5 text-left hover:text-[#D90429] transition-colors"
        >
          <span className="flex items-center gap-3">
            <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D90429]">
              01
            </span>
            <span className="font-display text-base sm:text-lg font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
              The Anatomy of Cuban Wear
            </span>
          </span>
          <span
            aria-hidden="true"
            className="font-mono text-sm text-[#52525B]"
          >
            {openSection === "anatomy" ? "−" : "+"}
          </span>
        </button>

        {openSection === "anatomy" && (
          <div className="pb-4 space-y-4">
            <p className="text-xs leading-relaxed text-[#52525B]">
              Cuban shirting spans two closely related warm-weather menswear
              staples: the traditional pleated guayabera and the open-notched
              Cuban (camp) collar shirt.
            </p>
            <div
              className={`grid gap-3 ${
                compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"
              }`}
            >
              {[...CUBAN_WEAR_SILHOUETTES, ...CUBAN_WEAR_HERITAGE].map(
                (item) => (
                  <div
                    key={item.title}
                    className="border border-[#E5E5E7] bg-[#F5F5F6] p-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D90429]">
                      {item.eyebrow}
                    </p>
                    <h4 className="mt-1 font-display text-sm font-bold uppercase text-[#0B0B0C]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                      {item.body}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Fabrics & Key Details */}
      <div>
        <button
          type="button"
          onClick={() => toggle("fabrics")}
          aria-expanded={openSection === "fabrics"}
          className="flex w-full items-center justify-between gap-4 py-3.5 text-left hover:text-[#D90429] transition-colors"
        >
          <span className="flex items-center gap-3">
            <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D90429]">
              02
            </span>
            <span className="font-display text-base sm:text-lg font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
              Fabrics &amp; Key Details
            </span>
          </span>
          <span
            aria-hidden="true"
            className="font-mono text-sm text-[#52525B]"
          >
            {openSection === "fabrics" ? "−" : "+"}
          </span>
        </button>

        {openSection === "fabrics" && (
          <div className="pb-4 space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
              BUILT FOR WARM-WEATHER AIRFLOW
            </p>
            <ul className="space-y-2 text-xs leading-relaxed text-[#52525B]">
              {CUBAN_WEAR_FABRIC_DETAILS.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#D90429]" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 3. How to Wear Cuban Shirts */}
      <div>
        <button
          type="button"
          onClick={() => toggle("styling")}
          aria-expanded={openSection === "styling"}
          className="flex w-full items-center justify-between gap-4 py-3.5 text-left hover:text-[#D90429] transition-colors"
        >
          <span className="flex items-center gap-3">
            <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D90429]">
              03
            </span>
            <span className="font-display text-base sm:text-lg font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
              How to Wear Cuban Shirts
            </span>
          </span>
          <span
            aria-hidden="true"
            className="font-mono text-sm text-[#52525B]"
          >
            {openSection === "styling" ? "−" : "+"}
          </span>
        </button>

        {openSection === "styling" && (
          <div
            className={`pb-4 grid gap-3 ${
              compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
            }`}
          >
            {CUBAN_WEAR_STYLING_TIPS.map((tip) => (
              <div
                key={tip.label}
                className="border border-[#E5E5E7] bg-[#F5F5F6] p-3.5"
              >
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]">
                  {tip.label}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
