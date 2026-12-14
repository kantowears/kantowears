"use client";

import React from "react";
import Link from "next/link";
import { BUSINESS_INFO } from "@/lib/business-info";
import { openCookieSettings } from "@/components/CookieConsentBanner";
import { useCurrency } from "@/context/CurrencyContext";

export function Footer() {
  const { currency, setCurrency } = useCurrency();
  return (
    <footer className="w-full bg-[#0B0B0C] text-white border-t border-[#27272A] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#27272A]">
          {/* Brand Identity + Business Details */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4D4D8]">
                ARCHITECTURAL STREET-EDITORIAL
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-[-0.02em]">
              {BUSINESS_INFO.tradingName}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8] max-w-sm">
              {BUSINESS_INFO.tagline}. Limited-run outerwear, structured
              shirting, Cuban wear, and precision-tailored silhouettes cut in
              red, black, and white.
            </p>

            {/* Business Details */}
            <div className="mt-8 border-t border-[#27272A] pt-5 space-y-1 font-mono text-[11px] text-[#D4D4D8]">
              <p className="font-semibold text-white">{BUSINESS_INFO.legalName}</p>
              <p>{BUSINESS_INFO.address}</p>
              <p>
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="underline hover:text-[#FF4D6D]"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>{" "}
                · {BUSINESS_INFO.supportPhone}
              </p>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8 font-mono text-xs uppercase tracking-[0.14em]">
            <div>
              <p className="text-[#D4D4D8] font-semibold mb-4">Storefront</p>
              <ul className="space-y-2.5 text-[#E4E4E7]">
                <li>
                  <Link href="/shop" className="hover:text-[#FF4D6D]">
                    Shop All
                  </Link>
                </li>
                <li>
                  <Link href="/category/vintage" className="hover:text-[#FF4D6D]">
                    Vintage
                  </Link>
                </li>
                <li>
                  <Link href="/category/cuban-wear" className="hover:text-[#FF4D6D]">
                    Cuban Wear
                  </Link>
                </li>
                <li>
                  <Link href="/category/pants" className="hover:text-[#FF4D6D]">
                    Pants
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#D4D4D8] font-semibold mb-4">Client Care</p>
              <ul className="space-y-2.5 text-[#E4E4E7]">
                <li>
                  <Link href="/track-order" className="hover:text-[#FF4D6D]">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-[#FF4D6D]">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-[#FF4D6D]">
                    Guest Checkout
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-[#FF4D6D]">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#D4D4D8] font-semibold mb-4">KANTO</p>
              <ul className="space-y-2.5 text-[#E4E4E7]">
                <li>
                  <Link href="/about" className="hover:text-[#FF4D6D]">
                    About Brand
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-[#FF4D6D]">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#FF4D6D]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/licenses" className="hover:text-[#FF4D6D]">
                    Licenses
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#D4D4D8] font-semibold mb-4">Legal</p>
              <ul className="space-y-2.5 text-[#E4E4E7]">
                <li>
                  <Link href="/privacy-policy" className="hover:text-[#FF4D6D]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms-of-service" className="hover:text-[#FF4D6D]">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/cookie-policy" className="hover:text-[#FF4D6D]">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openCookieSettings}
                    className="text-left uppercase hover:text-[#FF4D6D] underline"
                  >
                    Cookie Preferences
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Currency Selector */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4D4D8]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.legalName}. ALL RIGHTS
            RESERVED.
          </p>
          <div className="flex items-center gap-2" aria-label="Currency selector">
            <span className="text-[#A1A1AA]">CURRENCY:</span>
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`px-2 py-0.5 border transition-colors ${
                currency === "NGN"
                  ? "border-[#D90429] bg-[#D90429] text-white"
                  : "border-[#3F3F46] text-[#D4D4D8] hover:border-white"
              }`}
            >
              NGN (₦)
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`px-2 py-0.5 border transition-colors ${
                currency === "USD"
                  ? "border-[#D90429] bg-[#D90429] text-white"
                  : "border-[#3F3F46] text-[#D4D4D8] hover:border-white"
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
