"use client";

import React from "react";
import Link from "next/link";
import { openCookieSettings } from "@/components/CookieConsentBanner";
import { KantoLogo } from "@/components/KantoLogo";

const QUICK_LINKS = [
  { label: "New Arrivals", href: "/#collections" },
  { label: "Kuban Shirts", href: "/category/cuban-wear" },
  { label: "Tailored Pants", href: "/category/pants" },
  { label: "Shoes", href: "/category/shoes" },
  { label: "Accessories", href: "/category/accessories" },
  { label: "About Kanto", href: "/about" },
];

const CUSTOMER_CARE_LINKS = [
  { label: "FAQs", href: "/faq" },
  { label: "Shipping Policy", href: "/refund-policy" },
  { label: "Return Policy", href: "/refund-policy" },
  { label: "Size Guide", href: "/category/cuban-wear" },
  { label: "Contact Us", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="w-full bg-[#0A0A0A] text-white overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Column 1: Brand Identity */}
          <div className="sm:col-span-2 lg:col-span-6 space-y-4">
            <Link href="/" className="inline-block">
              <KantoLogo variant="dark" showTagline />
            </Link>

            <p className="text-xs leading-relaxed text-white/70 max-w-xs">
              KANTO is a premium fashion brand crafted for modern men who dress
              with purpose.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold text-white tracking-wide">
              Quick Links
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-white/70">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold text-white tracking-wide">
              Customer Care
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-white/70">
              {CUSTOMER_CARE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-white transition-colors text-left"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/60">
          <p>© {new Date().getFullYear()} KANTO. All rights reserved.</p>
          <p className="tracking-[0.14em] uppercase">
            DRESS WITH INTENTION <span className="mx-2 opacity-40">|</span> KANTO
          </p>
        </div>
      </div>
    </footer>
  );
}
