"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { StylingGuideAccordion } from "@/components/StylingGuideAccordion";

interface NavbarProps {
  categories?: Array<{ id: string; name: string; slug: string }>;
}

export function Navbar(props: NavbarProps) {
  void props;
  const { totalItems, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopAccordionOpen, setShopAccordionOpen] = useState(false);
  const [guideDropdownOpen, setGuideDropdownOpen] = useState(false);
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen && !guideDropdownOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setShopAccordionOpen(false);
        setGuideDropdownOpen(false);
        setMobileGuideOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        guideDropdownOpen &&
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setGuideDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [mobileMenuOpen, guideDropdownOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setShopAccordionOpen(false);
    setMobileGuideOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E5E7]"
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* Left: Mobile Menu + Brand Wordmark */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() =>
              setMobileMenuOpen((prev) => {
                if (prev) setShopAccordionOpen(false);
                return !prev;
              })
            }
            className="inline-flex items-center gap-2 text-xs font-sans font-medium uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span className="flex flex-col gap-1">
              <span className="block h-[1.5px] w-4 bg-current" />
              <span className="block h-[1.5px] w-4 bg-current" />
            </span>
          </button>

          <Link
            href="/"
            aria-label="KANTO Fashion House Home"
            className="inline-flex items-center transition-opacity hover:opacity-85"
          >
            <img
              src="/images/kanto-logo-header.png"
              alt="KANTO Fashion House"
              className="h-8 sm:h-9 w-auto"
            />
          </Link>
        </div>

        {/* Center: PRD 4.3 Primary Navigation */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-[12px] font-sans font-medium uppercase tracking-[0.14em] text-[#0B0B0C]"
          aria-label="Primary navigation"
        >
          <Link href="/" className="kanto-link py-1 whitespace-nowrap">
            Home
          </Link>
          <Link href="/shop" className="kanto-link py-1 whitespace-nowrap">
            Shop
          </Link>
          <Link
            href="/category/top-collections"
            className="kanto-link py-1 whitespace-nowrap"
          >
            Top Collections
          </Link>
          <Link href="/#new-arrivals" className="kanto-link py-1 whitespace-nowrap">
            New Arrivals
          </Link>
          <button
            type="button"
            onClick={() => setGuideDropdownOpen((prev) => !prev)}
            aria-expanded={guideDropdownOpen}
            aria-controls="desktop-styling-guide-dropdown"
            className={`inline-flex items-center gap-1.5 py-1 uppercase whitespace-nowrap transition-colors ${
              guideDropdownOpen
                ? "text-[#D90429]"
                : "text-[#0B0B0C] hover:text-[#D90429]"
            }`}
          >
            <span>Styling Guide</span>
            <svg
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                guideDropdownOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </nav>

        {/* Right: Search + Cart */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex items-center gap-2 text-xs font-sans font-medium uppercase tracking-[0.12em] text-[#0B0B0C] hover:text-[#D90429] transition-colors"
            aria-label="Search Kanto Luxury Wears"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 border border-[#0B0B0C] bg-[#0B0B0C] px-3.5 py-2 text-xs font-sans font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#D90429] hover:border-[#D90429] transition-colors ease-kanto"
            aria-label={`Open shopping bag with ${totalItems} items`}
          >
            <span>Bag</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center bg-white px-1 text-[10px] font-semibold text-[#0B0B0C]">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#E5E5E7] bg-white px-4 py-4 lg:hidden"
        >
          <nav
            className="flex flex-col gap-2.5 text-xs font-sans font-medium uppercase tracking-[0.14em]"
            aria-label="Mobile navigation"
          >
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Home</span>
              <span className="text-[#D90429]">01</span>
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setShopAccordionOpen((prev) => !prev)}
                aria-expanded={shopAccordionOpen}
                aria-controls="mobile-shop-accordion"
                className="flex w-full items-center justify-between py-1 text-left uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                <span>Shop All</span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#D90429]">02</span>
                  <svg
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      shopAccordionOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>

              {shopAccordionOpen && (
                <div
                  id="mobile-shop-accordion"
                  className="mt-1.5 ml-3 flex flex-col gap-2 border-l border-[#E5E5E7] pl-3 py-1"
                >
                  <Link
                    href="/shop"
                    onClick={closeMobileMenu}
                    className="py-0.5 text-[#52525B] hover:text-[#D90429]"
                  >
                    All Products
                  </Link>
                  <Link
                    href="/#vintage"
                    onClick={closeMobileMenu}
                    className="py-0.5 text-[#52525B] hover:text-[#D90429]"
                  >
                    Vintage
                  </Link>
                  <Link
                    href="/#cuban-wear"
                    onClick={closeMobileMenu}
                    className="py-0.5 text-[#52525B] hover:text-[#D90429]"
                  >
                    Cuban Wear
                  </Link>
                  <Link
                    href="/#pants"
                    onClick={closeMobileMenu}
                    className="py-0.5 text-[#52525B] hover:text-[#D90429]"
                  >
                    Pants
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/#new-arrivals"
              onClick={closeMobileMenu}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>New Arrivals</span>
              <span className="text-[#D90429]">03</span>
            </Link>

            <Link
              href="/category/top-collections"
              onClick={closeMobileMenu}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Top Collections</span>
              <span className="text-[#D90429]">04</span>
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileGuideOpen((prev) => !prev)}
                aria-expanded={mobileGuideOpen}
                aria-controls="mobile-styling-guide-accordion"
                className="flex w-full items-center justify-between py-1 text-left uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                <span>Styling Guide</span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#D90429]">05</span>
                  <svg
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      mobileGuideOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>

              {mobileGuideOpen && (
                <div
                  id="mobile-styling-guide-accordion"
                  className="mt-2 border-l border-[#E5E5E7] pl-3"
                >
                  <StylingGuideAccordion compact />
                </div>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Desktop Styling Guide Dropdown */}
      {guideDropdownOpen && (
        <div
          id="desktop-styling-guide-dropdown"
          className="hidden lg:block border-t border-[#E5E5E7] bg-white shadow-lg"
        >
          <div className="mx-auto max-w-[1440px] px-8 py-6">
            <div className="flex items-center justify-between gap-4 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                  SILHOUETTE, HERITAGE &amp; STYLING GUIDE
                </span>
              </div>
              <Link
                href="/category/cuban-wear"
                onClick={() => setGuideDropdownOpen(false)}
                className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
              >
                Shop Cuban Wear →
              </Link>
            </div>

            <StylingGuideAccordion />
          </div>
        </div>
      )}
    </header>
  );
}
