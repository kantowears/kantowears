"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { KantoLogo } from "@/components/KantoLogo";

interface NavbarProps {
  categories?: Array<{ id: string; name: string; slug: string }>;
}

const NAV_LINKS = [
  { label: "New Arrivals", href: "/#collections" },
  { label: "Kuban Shirts", href: "/category/cuban-wear" },
  { label: "Tailored Pants", href: "/category/pants" },
  { label: "Shoes", href: "/category/shoes" },
  { label: "Accessories", href: "/category/accessories" },
  { label: "About", href: "/about" },
];

export function Navbar(props: NavbarProps) {
  void props;
  const router = useRouter();
  const { totalItems, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      openSearch();
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Top Crimson Announcement Bar */}
      <div className="w-full bg-[#C41212] text-white">
        <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-4 sm:px-8 text-[11px] font-medium">
          <div className="hidden sm:block w-24" aria-hidden="true" />
          <p className="truncate text-center tracking-wide">
            Free Nationwide Delivery
            <span className="mx-2 opacity-60">|</span>
            Easy Returns
            <span className="mx-2 opacity-60">|</span>
            Shop with Confidence
          </p>
          <Link
            href="/track-order"
            className="shrink-0 inline-flex items-center gap-1 font-semibold hover:underline whitespace-nowrap"
          >
            <span>Track Order</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Main White Header */}
      <header className="w-full bg-white border-b border-[#E5E7EB]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          {/* Left: Mobile Menu Toggle + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center p-1.5 text-[#111111] hover:text-[#C41212] transition-colors lg:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link
              href="/"
              aria-label="KANTO Home"
              className="inline-flex items-center transition-opacity hover:opacity-85"
            >
              <KantoLogo variant="light" />
            </Link>
          </div>

          {/* Center-Left: Primary Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-medium text-[#111111]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="whitespace-nowrap hover:text-[#C41212] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Pill Search Input + Account + Bag */}
          <div className="flex items-center gap-3 sm:gap-4">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center gap-2 rounded-full bg-[#F3F4F6] px-3.5 py-1.5 w-48 lg:w-60 border border-transparent focus-within:border-[#C41212] focus-within:bg-white transition-colors"
            >
              <Search className="h-4 w-4 text-[#6B7280] shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Kanto..."
                aria-label="Search Kanto"
                className="w-full bg-transparent text-xs text-[#111111] placeholder:text-[#6B7280] focus:outline-none"
              />
            </form>

            <button
              type="button"
              onClick={openSearch}
              className="inline-flex md:hidden items-center justify-center p-1.5 text-[#111111] hover:text-[#C41212] transition-colors"
              aria-label="Search Kanto"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/auth"
              aria-label="Account"
              className="inline-flex items-center justify-center p-1.5 text-[#111111] hover:text-[#C41212] transition-colors"
            >
              <User className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex items-center justify-center p-1.5 text-[#111111] hover:text-[#C41212] transition-colors"
              aria-label={`Open shopping bag with ${totalItems} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C41212] px-1 text-[10px] font-bold text-white leading-none">
                {totalItems}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-[#E5E7EB] bg-white px-4 py-4 lg:hidden"
          >
            <nav
              className="flex flex-col gap-2 text-sm font-medium text-[#111111]"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 border-b border-[#F3F4F6] hover:text-[#C41212] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#C41212] font-semibold"
              >
                Track Order →
              </Link>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
