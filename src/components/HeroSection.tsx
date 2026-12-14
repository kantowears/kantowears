"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StoreBanner } from "@/lib/store-data";

interface HeroSectionProps {
  banners: StoreBanner[];
}

export function HeroSection({ banners }: HeroSectionProps) {
  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: "default-1",
            title: "Kanto Fashion House.",
            subtitle:
              "Top Collections — breathable open-knit Cuban shirts and coordinated sets tailored for effortless presence.",
            ctaLabel: "SHOP TOP COLLECTIONS",
            destinationUrl: "/shop",
            imageUrl: "/images/catalogue/kanto-burgundy-knit-cuban.jpg",
            placement: "HERO",
            displayOrder: 1,
          },
          {
            id: "default-2",
            title: "The Cuban Collar Edit.",
            subtitle:
              "Breathable open-mesh knits and relaxed resort silhouettes paired with wide-leg tailored trousers.",
            ctaLabel: "EXPLORE CUBAN WEAR",
            destinationUrl: "/category/cuban-wear",
            imageUrl: "/images/catalogue/cream-knit-espresso-set.jpg",
            placement: "HERO",
            displayOrder: 2,
          },
          {
            id: "default-3",
            title: "Heritage Vintage Sets.",
            subtitle:
              "Woodland stag and cave motif camp-collar sets crafted in crisp, timeless cuts.",
            ctaLabel: "VIEW VINTAGE",
            destinationUrl: "/category/vintage",
            imageUrl: "/images/catalogue/woodland-stag-vintage-set.jpg",
            placement: "HERO",
            displayOrder: 3,
          },
        ];

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToNext = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(goToNext, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused, goToNext]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || slides.length <= 1) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) goToNext();
    else goToPrev();
  };

  const slide = slides[activeSlide] ?? slides[0];

  return (
    <section
      className="relative w-full bg-[#F7F7F7] border-b border-[#E5E5E7]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Editorial Copy & Minimalist CTA */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.02em] leading-[0.98] text-[#0B0B0C]">
                {slide.title}
              </h1>

              <div className="mt-6 h-[2px] w-14 bg-[#D90429]" />

              {slide.subtitle && (
                <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-[#52525B]">
                  {slide.subtitle}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={slide.destinationUrl || "/shop"}
                  className="inline-flex items-center gap-3 bg-[#0B0B0C] px-7 py-4 text-xs font-mono uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors ease-kanto"
                >
                  <span>{slide.ctaLabel || "SHOP THE COLLECTION"}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

          </div>

          {/* Right: Sideways Slideshow Gallery-Framed Menswear Visual */}
          <div className="lg:col-span-6 relative">
            <div
              className="relative mx-auto max-w-[520px] aspect-[4/5] overflow-hidden border border-[#0B0B0C] bg-white touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="flex h-full w-full transition-transform duration-700 ease-kanto"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {slides.map((s) => (
                  <div key={s.id} className="h-full w-full shrink-0">
                    <img
                      src={s.imageUrl}
                      alt={s.title}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                ))}
              </div>
              {/* Minimalist Red Corner Accent */}
              <div
                className="absolute right-0 top-0 h-16 w-2 bg-[#D90429]"
                aria-hidden="true"
              />
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Previous slide"
                    className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex h-12 w-10 items-center justify-center text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] hover:text-[#D90429] hover:scale-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                  >
                    <ChevronLeft className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next slide"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-12 w-10 items-center justify-center text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] hover:text-[#D90429] hover:scale-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                  >
                    <ChevronRight className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
