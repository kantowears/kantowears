"use client";

import React from "react";
import Link from "next/link";
import type { StoreProductWithStock } from "@/lib/store-data";
import { useCurrency } from "@/context/CurrencyContext";

export function LookbookSection({
  products = [],
}: {
  products?: StoreProductWithStock[];
}) {
  const { formatPrice } = useCurrency();
  const featuredPieces = products.slice(0, 3);

  return (
    <section
      id="lookbook"
      className="w-full bg-[#181A1F] text-white border-y border-[#181A1F]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Campaign Editorial Photo */}
          <div className="lg:col-span-7 relative">
            <div className="relative aspect-[4/5] sm:aspect-[16/11] w-full overflow-hidden border border-[#27272A] bg-[#22252C]">
              <img
                src="/images/catalogue/kanto-burgundy-knit-cuban.jpg"
                alt="Kanto Fashion House Lookbook Campaign"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2 bg-[#181A1F]/90 border border-[#27272A] px-3 py-1.5">
                <span className="h-2 w-2 bg-[#9E1B24]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white">
                  CAMPAIGN // 04
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Manifesto + Shop the Look */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E0525E]">
                THE ARCHIVE MANIFESTO
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] leading-[0.98]">
                Cut in Red, Black & White.
              </h2>
              <div className="mt-5 h-[2px] w-16 bg-[#9E1B24]" />
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
                Kanto Wears strips away seasonal noise. Every garment in Drop 04
                is engineered around stark architectural contrast—heavyweight
                poplin, structured gabardine, and signal crimson accents
                built for clean everyday wear.
              </p>
            </div>

            {/* Shop the Look Mini Strip */}
            <div id="archive" className="mt-10 border-t border-[#27272A] pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA] mb-4">
                Featured in This Frame
              </p>
              <div className="space-y-3">
                {featuredPieces.map((item) => (
                  <Link
                    key={item.id}
                    href={`/product/${item.slug}`}
                    className="group flex items-center justify-between border border-[#27272A] bg-[#22252C] px-4 py-3 hover:border-[#9E1B24] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={`${item.name} — ${item.colorway}`}
                        className="h-11 w-9 object-cover object-top bg-[#F2F4F8]"
                      />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-white group-hover:text-[#E0525E] transition-colors">
                          {item.name}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D4D4D8]">
                          {item.sku}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-white">
                      {formatPrice(item.price)} →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
