"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { StoreBanner } from "@/lib/store-data";

interface HeroSectionProps {
  banners: StoreBanner[];
}

const DEFAULT_SLIDES: StoreBanner[] = [
  {
    id: "default-1",
    title: "DRESS WITH INTENTION",
    subtitle: "Premium fashion. Timeless style.",
    ctaLabel: "SHOP THE COLLECTION",
    destinationUrl: "/shop",
    imageUrl: "/images/catalogue/espresso-open-knit-cuban.jpg",
    placement: "HERO",
    displayOrder: 1,
  },
  {
    id: "default-2",
    title: "THE CUBAN EDIT",
    subtitle: "Breathable open-knit shirts crafted for modern presence.",
    ctaLabel: "SHOP KUBAN SHIRTS",
    destinationUrl: "/category/cuban-wear",
    imageUrl: "/images/catalogue/kanto-burgundy-knit-cuban.jpg",
    placement: "HERO",
    displayOrder: 2,
  },
  {
    id: "default-3",
    title: "TAILORED PRECISION",
    subtitle: "Sharp fit. Lasting comfort.",
    ctaLabel: "SHOP PANTS",
    destinationUrl: "/category/pants",
    imageUrl: "/images/catalogue/cream-knit-espresso-set.jpg",
    placement: "HERO",
    displayOrder: 3,
  },
];

function renderSplitHeadline(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) {
    return <span className="text-white">{title}</span>;
  }
  const lastWord = words[words.length - 1];
  const leading = words.slice(0, -1).join(" ");
  return (
    <>
      <span className="block text-white">{leading}</span>
      <span className="block text-[#C41212]">{lastWord}</span>
    </>
  );
}

export function HeroSection({ banners }: HeroSectionProps) {
  const slides = banners.length > 0 ? banners : DEFAULT_SLIDES;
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
    const timer = window.setInterval(goToNext, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused, goToNext]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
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
      className="relative w-full min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] bg-[#14110F] overflow-hidden touch-pan-y"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Image */}
      <img
        src={slide.imageUrl}
        alt={slide.title}
        className="absolute inset-0 h-full w-full object-cover object-left sm:object-center transition-opacity duration-700"
      />

      {/* Gradient Overlay for Right-Aligned Editorial Copy */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-black/25 via-black/60 to-black/90"
        aria-hidden="true"
      />

      {/* Content Container */}
      <div className="relative z-10 mx-auto flex min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] max-w-[1440px] items-center justify-center lg:justify-end px-4 sm:px-8 lg:px-16 py-12">
        <div className="w-full max-w-lg text-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#C41212]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-white/90">
              KANTO
            </span>
            <span className="h-[1px] w-8 bg-[#C41212]" aria-hidden="true" />
          </div>

          {/* Headline */}
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[64px] font-bold uppercase leading-[0.95] tracking-tight">
            {renderSplitHeadline(slide.title)}
          </h1>

          {/* Subtitle */}
          {slide.subtitle && (
            <p className="mt-3.5 text-sm sm:text-base font-medium text-white/85">
              {slide.subtitle}
            </p>
          )}

          {/* CTA Pill Button */}
          <div className="mt-7">
            <Link
              href={slide.destinationUrl || "/shop"}
              className="inline-flex items-center gap-2 rounded-full bg-[#C41212] hover:bg-[#9E0E0E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-md transition-colors"
            >
              <span>{slide.ctaLabel || "SHOP THE COLLECTION"}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom-Right Carousel Dots */}
      {slides.length > 1 && (
        <div
          className="absolute bottom-5 right-6 sm:right-10 z-10 flex items-center gap-2"
          aria-label="Hero slide indicators"
        >
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                idx === activeSlide
                  ? "bg-[#C41212]"
                  : "bg-white/75 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
