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
            title: "Urban Vintage. Cut for the Modern Man.",
            subtitle:
              "Camp-collar Cuban shirts, botanical vintage prints, and tailored trousers—curated in Lagos.",
            ctaLabel: "SHOP THE COLLECTION",
            destinationUrl: "/shop",
            imageUrl: "/images/shirts/botanical-tapestry.jpg",
            placement: "HERO",
            displayOrder: 1,
          },
          {
            id: "default-2",
            title: "The Cuban Collar Edit.",
            subtitle:
              "Breathable open-mesh knits and relaxed resort silhouettes built for effortless confidence.",
            ctaLabel: "EXPLORE CUBAN WEAR",
            destinationUrl: "/#cuban-wear",
            imageUrl: "/images/shirts/open-knit-cuban.jpg",
            placement: "HERO",
            displayOrder: 2,
          },
          {
            id: "default-3",
            title: "Heritage Prints & Embroidery.",
            subtitle:
              "African-inspired geometrics and delicate floral needlework in crisp, timeless cuts.",
            ctaLabel: "VIEW VINTAGE ARCHIVE",
            destinationUrl: "/#vintage",
            imageUrl: "/images/shirts/african-geometric.jpg",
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
  const indexLabel = `${String(activeSlide + 1).padStart(2, "0")} / ${String(
    slides.length
  ).padStart(2, "0")}`;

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

            {/* Slide Switcher & Swipe Buttons */}
            {slides.length > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5E5E7]">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0B0B0C]">
                    {indexLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`View hero slide ${idx + 1}`}
                        className={`h-[2px] transition-all duration-300 ease-kanto ${
                          idx === activeSlide
                            ? "w-10 bg-[#D90429]"
                            : "w-5 bg-[#0B0B0C]/25 hover:bg-[#0B0B0C]"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Previous slide"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#0B0B0C] bg-white text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next slide"
                    className="inline-flex h-10 items-center justify-center border border-[#0B0B0C] bg-white text-[#0B0B0C] hover:bg-[#D90429] hover:border-[#D90429] hover:text-white transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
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
                    aria-label="Swipe to previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center border border-[#0B0B0C] bg-white/95 text-[#0B0B0C] shadow-sm hover:bg-[#0B0B0C] hover:text-white transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Swipe to next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center border border-[#0B0B0C] bg-white/95 text-[#0B0B0C] shadow-sm hover:bg-[#D90429] hover:border-[#D90429] hover:text-white transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
              <div className="absolute left-4 bottom-4 bg-white/95 border border-[#0B0B0C] px-3.5 py-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#0B0B0C]">
                  STUDIO PHOTOGRAPHY // NATURAL LIGHT
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
