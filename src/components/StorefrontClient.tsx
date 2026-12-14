"use client";

import React from "react";
import Link from "next/link";
import type { StoreBanner, StoreCategory, StoreProductWithStock } from "@/lib/store-data";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { DropTicker } from "./DropTicker";
import { ProductGrid } from "./ProductGrid";
import { ProductCard } from "./ProductCard";
import { LookbookSection } from "./LookbookSection";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";

interface StorefrontClientProps {
  products: StoreProductWithStock[];
  categories: StoreCategory[];
  heroBanners: StoreBanner[];
  midBanner: StoreBanner | null;
}

export function StorefrontClient({
  products,
  categories,
  heroBanners,
  midBanner,
}: StorefrontClientProps) {
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 3);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar categories={categories} />
      <main className="flex-1">
        {/* 1 & 2: Main Promotional Hero Section */}
        <HeroSection banners={heroBanners} />
        <DropTicker />

        {/* 3: New Arrivals */}
        {newArrivals.length > 0 && (
          <section
            id="new-arrivals"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-16 pb-10 border-b border-[#E5E5E7]"
          >
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    JUST LANDED
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                Shop All →
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* 4: Featured Products with Dynamic Category Tabs */}
        <ProductGrid
          products={products}
          categories={categories}
          title="Featured Pieces"
          eyebrow="SEASON 04 LINEUP"
          sectionId="lineup"
        />

        {/* 5: Product Categories */}
        {categories.length > 0 && (
          <section
            id="categories"
            className="w-full bg-[#F5F5F6] border-y border-[#E5E5E7] py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-[#D90429]" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                      COLLECTIONS BY SILHOUETTE
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
                    Shop by Category
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="group relative aspect-[4/5] overflow-hidden border border-[#E5E5E7] bg-white hover:border-[#0B0B0C] transition-colors"
                  >
                    <img
                      src={cat.image || "/images/product-trench.jpg"}
                      alt={cat.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-kanto group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/85 via-[#0B0B0C]/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D90429] bg-white px-2 py-0.5">
                        {cat.productCount} PIECES
                      </span>
                      <h3 className="mt-2 font-display text-xl font-extrabold uppercase tracking-tight">
                        {cat.name}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/80 group-hover:text-white">
                        Explore →
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6: Best-Selling Products */}
        {bestSellers.length > 0 && (
          <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16">
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    MOST COVETED
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                View All →
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* 7: Promotional Banner / Lookbook */}
        {midBanner ? (
          <section className="w-full bg-[#0B0B0C] text-white border-t border-[#27272A]">
            <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 relative min-h-[420px] lg:min-h-[540px] overflow-hidden">
                <img
                  src={midBanner.imageUrl}
                  alt={midBanner.title}
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="lg:col-span-5 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
                    CAMPAIGN SPOTLIGHT
                  </span>
                </div>
                <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
                  {midBanner.title}
                </h2>
                {midBanner.subtitle && (
                  <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                    {midBanner.subtitle}
                  </p>
                )}
                <div className="mt-8">
                  <Link
                    href={midBanner.destinationUrl || "/shop"}
                    className="inline-flex items-center gap-3 bg-[#D90429] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#0B0B0C] transition-colors"
                  >
                    <span>{midBanner.ctaLabel || "EXPLORE"}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <LookbookSection />
        )}
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
