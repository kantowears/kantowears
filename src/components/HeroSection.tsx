"use client";

import React, { useState } from "react";
import { HERO_SLIDES } from "@/data/products";
import { ProductCategory } from "@/types/store";

interface HeroSectionProps {
  onSelectCategory?: (category: ProductCategory) => void;
}

export function HeroSection({ onSelectCategory }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = HERO_SLIDES[activeSlide];

  const handleCta = () => {
    if (onSelectCategory) {
      onSelectCategory(slide.targetCategory);
    }
    const el = document.getElementById("lineup");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#F5F5F6] border-b border-[#E5E5E7]">
      <div className="mx-auto relative max-w-[1440px] min-h-[620px] lg:min-h-[760px] flex flex-col justify-between px-4 sm:px-8 py-8 lg:py-12">
        {/* Left Vertical SCROLL Cue (Inspired by Ref 2, evolved with crimson dot) */}
        <div
          className="hidden md:flex flex-col items-center gap-3 absolute left-6 bottom-10 z-20"
          aria-hidden="true"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#0B0B0C] [writing-mode:vertical-rl] rotate-180">
            SCROLL
          </span>
          <span className="h-10 w-[1px] bg-[#0B0B0C]" />
          <span className="h-1.5 w-1.5 bg-[#D90429]" />
        </div>

        {/* Right Slide Index & Controls (01 / 04) */}
        <div className="hidden md:flex flex-col items-end gap-3 absolute right-8 top-1/2 -translate-y-1/2 z-20">
          <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0B0B0C]">
            {slide.index}
          </span>
          <div className="flex flex-col gap-2.5 mt-1">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`View hero slide ${idx + 1}`}
                className={`h-[2px] transition-all duration-300 ease-kanto ${
                  idx === activeSlide
                    ? "w-7 bg-[#D90429]"
                    : "w-3.5 bg-[#0B0B0C]/30 hover:bg-[#0B0B0C]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Top Micro Metadata */}
        <div className="relative z-20 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B0B0C]">
              {slide.collection}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#52525B] md:hidden">
            {slide.index}
          </span>
        </div>

        {/* Center Layered Composition: Crimson Pillar + Giant Display Type + Portrait */}
        <div className="relative my-6 flex-1 flex items-center justify-center">
          {/* Crimson Architectural Pillar behind portrait */}
          <div
            className="absolute inset-y-4 left-1/2 -translate-x-1/2 w-[54%] max-w-[380px] bg-[#D90429] opacity-95 pointer-events-none"
            aria-hidden="true"
          />

          {/* Giant Layered Display Wordmark (Behind Subject) */}
          <div
            className="relative z-10 w-full select-none pointer-events-none flex flex-col items-center justify-center text-center"
            aria-hidden="true"
          >
            <span className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.84] text-[#0B0B0C] text-[18vw] sm:text-[130px] lg:text-[176px]">
              KANTO
            </span>
            <span className="font-display font-extrabold uppercase tracking-[0.06em] leading-[0.88] text-[#0B0B0C]/10 text-[13vw] sm:text-[96px] lg:text-[132px] -mt-2">
              WEARS
            </span>
          </div>

          {/* Editorial Model Portrait */}
          <div className="absolute inset-0 z-10 flex items-end justify-center pointer-events-none">
            <div className="relative h-[420px] sm:h-[520px] lg:h-[620px] w-[290px] sm:w-[360px] lg:w-[430px] overflow-hidden border border-[#0B0B0C]/15 bg-[#E5E5E7]">
              <img
                src={slide.image}
                alt={slide.headline}
                className="h-full w-full object-cover object-top transition-all duration-700 ease-kanto"
              />
            </div>
          </div>
        </div>

        {/* Bottom Overlay Copy + CTA */}
        <div className="relative z-20 flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
          <div className="max-w-md bg-white/90 backdrop-blur-sm border border-[#0B0B0C] p-5 sm:p-6">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]">
              {slide.headline}
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#52525B]">
              {slide.subcopy}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCta}
                className="inline-flex items-center gap-3 bg-[#0B0B0C] px-5 py-3 text-xs font-mono uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors ease-kanto"
              >
                <span>{slide.ctaLabel}</span>
                <span>→</span>
              </button>
              <a
                href="#lookbook"
                className="px-3 py-3 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors"
              >
                Lookbook
              </a>
            </div>
          </div>

          {/* Mobile Slide Dots */}
          <div className="flex items-center gap-2 md:hidden">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 transition-all ${
                  idx === activeSlide
                    ? "w-8 bg-[#D90429]"
                    : "w-3 bg-[#0B0B0C]/25"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
