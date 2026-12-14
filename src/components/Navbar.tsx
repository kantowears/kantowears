"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface NavbarProps {
  categories?: Array<{ id: string; name: string; slug: string }>;
}

export function Navbar({ categories }: NavbarProps) {
  const { totalItems, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navCategories =
    categories && categories.length > 0
      ? categories
      : [
          { id: "vintage", name: "Vintage", slug: "vintage" },
          { id: "cuban-wear", name: "Cuban Wear", slug: "cuban-wear" },
          { id: "pants", name: "Pants", slug: "pants" },
          { id: "top-collections", name: "Top Collections", slug: "top-collections" },
        ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E5E7]">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* Left: Mobile Menu + Brand Wordmark */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors lg:hidden"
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
            className="font-display text-2xl sm:text-[26px] font-bold tracking-[0.06em] uppercase text-[#0B0B0C] flex items-center gap-1.5"
          >
            <span>KANTO</span>
            <span
              className="inline-block h-2 w-2 bg-[#D90429]"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Center: PRD 4.3 Primary Navigation */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-[11px] font-mono uppercase tracking-[0.16em] text-[#0B0B0C]"
          aria-label="Primary navigation"
        >
          <Link href="/" className="kanto-link py-1">
            Home
          </Link>
          <Link href="/shop" className="kanto-link py-1">
            Shop
          </Link>
          <Link href="/#vintage" className="kanto-link py-1">
            Vintage
          </Link>
          <Link href="/#cuban-wear" className="kanto-link py-1">
            Cuban Wear
          </Link>
          <Link href="/#pants" className="kanto-link py-1">
            Pants
          </Link>
          <Link href="/#new-arrivals" className="kanto-link py-1">
            New Arrivals
          </Link>
        </nav>

        {/* Right: Search + Cart */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors"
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
            className="inline-flex items-center gap-2 border border-[#0B0B0C] bg-[#0B0B0C] px-3.5 py-2 text-xs font-mono uppercase tracking-[0.14em] text-white hover:bg-[#D90429] hover:border-[#D90429] transition-colors ease-kanto"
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
          className="border-t border-[#E5E5E7] bg-white px-4 py-5 lg:hidden"
        >
          <nav className="flex flex-col gap-3.5 text-xs font-mono uppercase tracking-[0.16em]">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Home</span>
              <span className="text-[#D90429]">01</span>
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Shop All</span>
              <span className="text-[#D90429]">02</span>
            </Link>
            <Link
              href="/#vintage"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Vintage Shirts</span>
              <span className="text-[#D90429]">03</span>
            </Link>
            <Link
              href="/#cuban-wear"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Cuban Wear</span>
              <span className="text-[#D90429]">04</span>
            </Link>
            <Link
              href="/#pants"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Pants</span>
              <span className="text-[#D90429]">05</span>
            </Link>
            <Link
              href="/#new-arrivals"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>New Arrivals</span>
              <span className="text-[#D90429]">06</span>
            </Link>
            <div className="border-t border-[#E5E5E7] pt-3 flex flex-col gap-2.5">
              {navCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#52525B] hover:text-[#D90429]"
                >
                  {cat.name}
                </Link>
              ))}
              <Link
                href="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="pt-2 text-[#0B0B0C] hover:text-[#D90429]"
              >
                Track Order →
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
