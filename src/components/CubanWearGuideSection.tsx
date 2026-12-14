import React from "react";
import {
  CUBAN_WEAR_FABRIC_DETAILS,
  CUBAN_WEAR_HERITAGE,
  CUBAN_WEAR_SILHOUETTES,
  CUBAN_WEAR_STYLING_TIPS,
} from "@/data/cuban-wear-guide";

export function CubanWearGuideSection() {
  return (
    <section
      aria-labelledby="cuban-wear-guide-heading"
      className="mt-20 border-t border-[#0B0B0C] pt-14"
    >
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 bg-[#D90429]" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
          SILHOUETTE, HERITAGE & STYLING GUIDE
        </span>
      </div>
      <h2
        id="cuban-wear-guide-heading"
        className="mt-2 font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]"
      >
        The Anatomy of Cuban Wear
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52525B]">
        Cuban shirting spans two closely related warm-weather menswear staples:
        the traditional pleated guayabera and the open-notched Cuban (camp)
        collar shirt.
      </p>

      {/* Two Sides */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {CUBAN_WEAR_SILHOUETTES.map((item) => (
          <article
            key={item.title}
            className="border border-[#E5E5E7] bg-[#F5F5F6] p-6"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D90429]">
              {item.eyebrow}
            </p>
            <h3 className="mt-2 font-display text-xl font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      {/* Origins & Fabrics */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {CUBAN_WEAR_HERITAGE.map((item) => (
            <article
              key={item.title}
              className="border border-[#E5E5E7] bg-white p-6"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B]">
                {item.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#52525B]">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <article className="lg:col-span-5 border border-[#0B0B0C] bg-white p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D90429]">
            FABRICS & KEY DETAILS
          </p>
          <h3 className="mt-2 font-display text-lg font-bold uppercase tracking-[-0.01em] text-[#0B0B0C]">
            Built for Warm-Weather Airflow
          </h3>
          <ul className="mt-3 space-y-3 text-xs leading-relaxed text-[#52525B]">
            {CUBAN_WEAR_FABRIC_DETAILS.map((detail) => (
              <li key={detail} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#D90429]" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* How to Wear */}
      <div className="mt-6 border border-[#E5E5E7] bg-[#F5F5F6] p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B]">
          HOW TO WEAR CUBAN SHIRTS
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          {CUBAN_WEAR_STYLING_TIPS.map((tip) => (
            <div key={tip.label}>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]">
                {tip.label}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                {tip.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
