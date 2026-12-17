"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { KantoLogo } from "@/components/KantoLogo";

interface NavbarProps {
  categories?: Array<{ id: string; name: string; slug: string }>;
}

type NavIconKey =
  | "new-arrivals"
  | "shirts"
  | "pants"
  | "shoes"
  | "accessories"
  | "about";

const NAV_LINKS: Array<{ label: string; href: string; icon: NavIconKey }> = [
  { label: "New Arrivals", href: "/#collections", icon: "new-arrivals" },
  { label: "Kuban Shirts", href: "/category/cuban-wear", icon: "shirts" },
  { label: "Tailored Pants", href: "/category/pants", icon: "pants" },
  { label: "Shoes", href: "/category/shoes", icon: "shoes" },
  { label: "Accessories", href: "/category/accessories", icon: "accessories" },
  { label: "About", href: "/about", icon: "about" },
];

function NavIcon({
  name,
  className = "h-4 w-4",
}: {
  name: NavIconKey;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className,
  };

  switch (name) {
    case "new-arrivals":
      return (
        <svg {...common}>
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 16l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z" />
        </svg>
      );
    case "shirts":
      return (
        <svg {...common}>
          <path d="M15 3h-6l-4 3-2 4 3 1.5V20a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8.5L21 10l-2-4-4-3z" />
          <path d="M9 3l3 4 3-4" />
        </svg>
      );
    case "pants":
      return (
        <svg {...common}>
          <path d="M6 3h12l1.5 18h-5l-2.5-10-2.5 10h-5L6 3z" />
          <path d="M6 7h12" />
        </svg>
      );
    case "shoes":
      return (
        <svg {...common}>
          <path d="M3 16v3h18v-2.5c0-1.2-.9-2.2-2.1-2.4l-4.4-.8L10 8 6.5 9.5 5 14H4a1 1 0 0 0-1 2z" />
        </svg>
      );
    case "accessories":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="5" />
          <path d="M9 7V3h6v4" />
          <path d="M9 17v4h6v-4" />
          <path d="M12 10v2l1.5 1" />
        </svg>
      );
    case "about":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
  }
}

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
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#111111]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group inline-flex items-center gap-1.5 whitespace-nowrap hover:text-[#C41212] transition-colors"
              >
                <NavIcon
                  name={item.icon}
                  className="h-3.5 w-3.5 text-[#6B7280] group-hover:text-[#C41212] transition-colors shrink-0"
                />
                <span>{item.label}</span>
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
                  className="group flex items-center justify-between py-2.5 border-b border-[#F3F4F6] hover:text-[#C41212] transition-colors"
                >
                  <span>{item.label}</span>
                  <NavIcon
                    name={item.icon}
                    className="h-[18px] w-[18px] text-[#6B7280] group-hover:text-[#C41212] transition-colors shrink-0"
                  />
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
