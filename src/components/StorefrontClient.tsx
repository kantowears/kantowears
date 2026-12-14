"use client";

import React from "react";
import Link from "next/link";
import type {
  StoreBanner,
  StoreCategory,
  StoreProductWithStock,
} from "@/lib/store-data";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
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
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 6);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 6);

  const vintageProducts = products
    .filter((p) => p.category.toLowerCase().includes("vintage"))
    .slice(0, 6);
  const cubanProducts = products
    .filter((p) => p.category.toLowerCase().includes("cuban"))
    .slice(0, 6);
  const pantsProducts = products
    .filter(
      (p) =>
        p.category.toLowerCase().includes("pant") ||
        p.category.toLowerCase().includes("bottom")
    )
    .slice(0, 6);

  const displayVintage =
    vintageProducts.length > 0 ? vintageProducts : products.slice(0, 3);
  const displayCuban =
    cubanProducts.length > 0 ? cubanProducts : products.slice(0, 4);
  const displayPants =
    pantsProducts.length > 0 ? pantsProducts : products.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      {/* 1. Header & Navigation */}
      <Navbar categories={categories} />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 2. Main Editorial Hero */}
        <HeroSection banners={heroBanners} />

        {/* 3. Shop by Category */}
        {categories.length > 0 && (
          <section
            id="categories"
            className="w-full bg-white border-b border-[#E5E5E7] py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-[#D90429]" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                      CURATED DEPARTMENTS
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
                    Shop by Category
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
                >
                  All Categories →
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="group relative aspect-[3/4] overflow-hidden border border-[#E5E5E7] bg-[#F7F7F7] hover:border-[#0B0B0C] transition-colors"
                  >
                    <img
                      src={cat.image || "/images/catalogue/kanto-burgundy-knit-cuban.jpg"}
                      alt={`${cat.name} category collection`}
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-kanto group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D90429] bg-white px-2 py-0.5">
                        {cat.productCount} PIECES
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">
                        {cat.name}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white">
                        Explore →
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. New Arrivals */}
        {newArrivals.length > 0 && (
          <section
            id="new-arrivals"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 border-b border-[#E5E5E7]"
          >
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    JUST LANDED
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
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

        {/* 5. Vintage Collection */}
        {displayVintage.length > 0 && (
          <section
            id="vintage"
            className="w-full bg-[#F7F7F7] border-b border-[#E5E5E7] py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
              <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-[#D90429]" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                      BOTANICAL · GEOMETRIC · EMBROIDERED
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
                    The Vintage Collection
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
                >
                  View Vintage →
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayVintage.map((p) => (
                  <ProductCard key={`vintage-${p.id}`} product={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. Cuban Wear Collection (Asymmetric Editorial Split) */}
        {displayCuban.length > 0 && (
          <section
            id="cuban-wear"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 border-b border-[#E5E5E7]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-24">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    CAMP COLLAR · GUAYABERA HERITAGE
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
                  Cuban Wear Edit
                </h2>
                <div className="mt-4 h-[2px] w-12 bg-[#D90429]" />
                <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                  Relaxed boxy camp-collar silhouettes rooted in classic
                  guayabera and resort tailoring. Crafted in breathable open-knit
                  weaves, combed cotton twill, and embroidered poplin with
                  straight hems designed to wear untucked.
                </p>
                <Link
                  href="/category/cuban-wear"
                  className="mt-6 inline-flex items-center gap-3 bg-[#0B0B0C] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#D90429] transition-colors"
                >
                  <span>Explore Cuban Wear & Guide</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {displayCuban.map((p) => (
                  <ProductCard key={`cuban-${p.id}`} product={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Pants Collection */}
        {displayPants.length > 0 && (
          <section
            id="pants"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 border-b border-[#E5E5E7]"
          >
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    TAILORED & RELAXED FITS
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
                  Pants & Trousers
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                Shop Pants →
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPants.map((p) => (
                <ProductCard key={`pants-${p.id}`} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* 8. Featured Products with Dynamic Category Tabs */}
        <ProductGrid
          products={products}
          categories={categories}
          title="Featured Pieces"
          eyebrow="CURATED LINEUP"
          sectionId="lineup"
        />

        {/* 9. Best Sellers */}
        {bestSellers.length > 0 && (
          <section
            id="best-sellers"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 border-t border-[#E5E5E7]"
          >
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#D90429]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                    MOST COVETED
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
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
              {bestSellers.map((p, idx) => (
                <div key={`best-${p.id}`} className="relative">
                  <span className="mb-2 inline-block font-mono text-xs font-semibold text-[#D90429]">
                    0{idx + 1}
                  </span>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 10. Promotional Banner / Lookbook */}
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
                  <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4D4D8]">
                    CAMPAIGN SPOTLIGHT
                  </span>
                </div>
                <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-[-0.01em]">
                  {midBanner.title}
                </h2>
                {midBanner.subtitle && (
                  <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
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
          <LookbookSection products={products} />
        )}
      </main>

      {/* 11. Architectural Footer */}
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
