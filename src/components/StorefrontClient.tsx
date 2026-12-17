"use client";

import React from "react";
import Link from "next/link";
import { Package, ShieldCheck, Truck } from "lucide-react";
import type {
  StoreBanner,
  StoreCategory,
  StoreProductWithStock,
} from "@/lib/store-data";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { ProductCard } from "./ProductCard";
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
  const cubanProducts = products.filter((p) =>
    p.category.toLowerCase().includes("cuban")
  );
  const collectionProducts = (
    cubanProducts.length >= 6 ? cubanProducts : products
  ).slice(0, 6);

  const pantsProducts = products.filter(
    (p) =>
      p.category.toLowerCase().includes("pant") ||
      p.category.toLowerCase().includes("bottom") ||
      p.category.toLowerCase().includes("trouser")
  );
  const displayPants = (
    pantsProducts.length > 0 ? pantsProducts : products.slice(6, 8)
  ).slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      {/* 1. Announcement Bar & Header Navigation */}
      <Navbar categories={categories} />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 2. Full-Width Editorial Hero Banner */}
        <HeroSection banners={heroBanners} />

        {/* 3. OUR COLLECTIONS (6-Column Showcase) */}
        {collectionProducts.length > 0 && (
          <section
            id="collections"
            className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-10 pb-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1 bg-[#C41212]" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide text-[#111111]">
                  OUR COLLECTIONS
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C41212] hover:underline whitespace-nowrap"
              >
                <span>View All</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {collectionProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* 4. TAILORED PANTS Split Feature */}
        <section
          id="pants"
          className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-2 pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-stretch">
            {/* Left 2 Columns: Dark Moody Promo Banner */}
            <div className="lg:col-span-2 relative rounded-lg overflow-hidden bg-[#14110F] min-h-[290px] sm:min-h-[340px] flex items-center">
              <img
                src={midBanner?.imageUrl || "/images/product-trouser.jpg"}
                alt={midBanner?.title || "Kanto Tailored Pants"}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/15"
                aria-hidden="true"
              />
              <div className="relative z-10 p-6 sm:p-10 max-w-sm">
                <div className="inline-flex items-center gap-2.5">
                  <span className="h-[1px] w-6 bg-[#C41212]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
                    KANTO
                  </span>
                  <span className="h-[1px] w-6 bg-[#C41212]" aria-hidden="true" />
                </div>

                <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-[44px] font-bold uppercase leading-[0.95] text-white">
                  {midBanner?.title || (
                    <>
                      TAILORED
                      <br />
                      PANTS
                    </>
                  )}
                </h2>

                <p className="mt-2.5 text-xs sm:text-sm font-medium text-white/85">
                  {midBanner?.subtitle || "Sharp Fit. Lasting Comfort."}
                </p>

                <div className="mt-5">
                  <Link
                    href={midBanner?.destinationUrl || "/category/pants"}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C41212] hover:bg-[#9E0E0E] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors"
                  >
                    <span>{midBanner?.ctaLabel || "SHOP PANTS"}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right 2 Columns: 2 Tailored Pants Cards */}
            {displayPants.length > 0 && (
              <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                {displayPants.map((p) => (
                  <ProductCard key={`pants-${p.id}`} product={p} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. Trust / Value Proposition */}
        <section
          aria-label="Storefront guarantees"
          className="w-full"
        >
          <div className="mx-auto max-w-[1440px] px-3 sm:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-3 gap-2 sm:gap-8">
              <div className="flex items-center justify-center gap-1.5 sm:gap-3.5 min-w-0">
                <ShieldCheck
                  className="h-5 w-5 sm:h-7 sm:w-7 text-[#111111] shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold text-[#111111] leading-tight">
                    Secure Checkout
                  </p>
                  <p className="text-[9px] sm:text-[11px] text-[#6B7280] leading-tight">
                    Your data is safe with us
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 sm:gap-3.5 min-w-0">
                <Truck
                  className="h-5 w-5 sm:h-7 sm:w-7 text-[#111111] shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold text-[#111111] leading-tight">
                    Nationwide Delivery
                  </p>
                  <p className="text-[9px] sm:text-[11px] text-[#6B7280] leading-tight">
                    Fast and reliable
                  </p>
                </div>
              </div>

              <Link
                href="/track-order"
                className="flex items-center justify-center gap-1.5 sm:gap-3.5 min-w-0 hover:opacity-80 transition-opacity"
              >
                <Package
                  className="h-5 w-5 sm:h-7 sm:w-7 text-[#111111] shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold text-[#111111] leading-tight">
                    Easy Order Tracking
                  </p>
                  <p className="text-[9px] sm:text-[11px] text-[#6B7280] leading-tight">
                    Track your order in real-time
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Black Footer */}
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
