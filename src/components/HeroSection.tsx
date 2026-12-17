"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
    imageUrl: "/images/hero/hero-brown-trousers.jpg",
    placement: "HERO",
    displayOrder: 1,
  },
  {
    id: "default-2",
    title: "THE KNIT EDIT",
    subtitle: "Textured open-knit polos crafted for modern presence.",
    ctaLabel: "SHOP KNITWEAR",
    destinationUrl: "/category/cuban-wear",
    imageUrl: "/images/hero/hero-knit-polo.jpg",
    placement: "HERO",
    displayOrder: 2,
  },
  {
    id: "default-3",
    title: "TAILORED PRECISION",
    subtitle: "Sharp fit. Lasting comfort.",
    ctaLabel: "SHOP TAILORED PANTS",
    destinationUrl: "/category/pants",
    imageUrl: "/images/hero/hero-white-trousers.jpg",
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
      {/* Sliding Background Image Track */}
      <div
        className="absolute inset-0 flex h-full w-full transition-transform duration-700 ease-out will-change-transform"
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {slides.map((s) => (
          <div key={s.id} className="relative h-full w-full shrink-0">
            <img
              src={s.imageUrl}
              alt={s.title}
              className="h-full w-full object-cover object-center"
            />
          </div>
        ))}
      </div>

      {/* Gradient Overlay for Overlaid Editorial Copy Contrast */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/55 to-black/35 lg:bg-gradient-to-r lg:from-black/35 lg:via-black/65 lg:to-black/90"
        aria-hidden="true"
      />

      {/* Overlaid Content Container (Strict Visual Hierarchy) */}
      <div className="relative z-10 mx-auto flex min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] max-w-[1440px] items-center justify-center lg:justify-end px-4 sm:px-8 lg:px-16 py-12">
        <div className="w-full max-w-lg text-center lg:text-right flex flex-col items-center lg:items-end">
          {/* 1. Eyebrow */}
          <div className="inline-flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#C41212]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-white/90">
              KANTO
            </span>
            <span className="h-[1px] w-8 bg-[#C41212]" aria-hidden="true" />
          </div>

          {/* 2. Primary Headline */}
          <h1 className="mt-3.5 font-display text-4xl sm:text-5xl lg:text-[64px] font-bold uppercase leading-[0.95] tracking-tight drop-shadow-sm">
            {renderSplitHeadline(slide.title)}
          </h1>

          {/* 3. Supporting Subtitle */}
          {slide.subtitle && (
            <p className="mt-4 max-w-md text-sm sm:text-base font-medium leading-relaxed text-white/85">
              {slide.subtitle}
            </p>
          )}

          {/* 4. Primary CTA Pill Button */}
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

      {/* Left / Right Slide Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous slide"
            className="hidden sm:inline-flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white/90 hover:bg-[#C41212] hover:text-white backdrop-blur-sm transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="hidden sm:inline-flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white/90 hover:bg-[#C41212] hover:text-white backdrop-blur-sm transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* 5. Bottom-Right Carousel Dots */}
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
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === activeSlide
                  ? "w-7 bg-[#C41212]"
                  : "w-2.5 bg-white/75 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
