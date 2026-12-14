"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface NavbarProps {
  categories?: Array<{ id: string; name: string; slug: string }>;
}

export function Navbar({ categories }: NavbarProps) {
  const { totalItems, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navCategories =
    categories && categories.length > 0
      ? categories
      : [
          { id: "outerwear", name: "OUTERWEAR", slug: "outerwear" },
          { id: "tops", name: "TOPS", slug: "tops" },
          { id: "bottoms", name: "BOTTOMS", slug: "bottoms" },
          { id: "accessories", name: "ACCESSORIES", slug: "accessories" },
        ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E5E7]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* Left: Mobile Menu + Search */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <span className="flex flex-col gap-1">
              <span className="block h-[1.5px] w-4 bg-current" />
              <span className="block h-[1.5px] w-4 bg-current" />
            </span>
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={openSearch}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors"
            aria-label="Search Kanto Wears"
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
        </div>

        {/* Center: Brand Wordmark */}
        <Link
          href="/"
          className="font-display text-lg sm:text-xl font-extrabold tracking-[0.14em] uppercase text-[#0B0B0C] flex items-center gap-1.5"
        >
          <span>KANTO WEARS</span>
          <span
            className="inline-block h-2 w-2 bg-[#D90429]"
            aria-hidden="true"
          />
        </Link>

        {/* Right: Desktop Nav + Track Order + Bag */}
        <div className="flex items-center gap-5 sm:gap-7">
          <nav
            className="hidden lg:flex items-center gap-7 text-xs font-mono uppercase tracking-[0.14em] text-[#0B0B0C]"
            aria-label="Primary navigation"
          >
            <Link href="/shop" className="kanto-link py-1">
              Shop
            </Link>
            <Link href="/#new-arrivals" className="kanto-link py-1">
              New Arrivals
            </Link>
            <Link href="/#categories" className="kanto-link py-1">
              Categories
            </Link>
            <Link href="/track-order" className="kanto-link py-1">
              Track Order
            </Link>
          </nav>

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
        <div className="border-t border-[#E5E5E7] bg-white px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-3.5 text-xs font-mono uppercase tracking-[0.16em]">
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Shop All</span>
              <span className="text-[#D90429]">01</span>
            </Link>
            <Link
              href="/#new-arrivals"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>New Arrivals</span>
              <span className="text-[#D90429]">02</span>
            </Link>
            <div className="border-y border-[#E5E5E7] py-2.5 flex flex-col gap-2">
              <span className="text-[10px] text-[#52525B]">Categories</span>
              {navCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-0.5 text-[#0B0B0C] hover:text-[#D90429]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Shopping Cart ({totalItems})</span>
              <span className="text-[#D90429]">03</span>
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#0B0B0C] hover:text-[#D90429]"
            >
              <span>Track Order</span>
              <span className="text-[#D90429]">04</span>
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1 text-[#52525B] hover:text-[#D90429]"
            >
              <span>About Kanto</span>
              <span>—</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
