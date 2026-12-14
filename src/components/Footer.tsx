"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BUSINESS_INFO } from "@/lib/business-info";
import { openCookieSettings } from "@/components/CookieConsentBanner";

export function Footer() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !consent) return;
    setSubscribed(true);
    setEmail("");
    setConsent(false);
  };

  return (
    <footer className="w-full bg-[#0B0B0C] text-white border-t border-[#27272A] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#27272A]">
          {/* Newsletter + Business Details */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4D4D8]">
                EARLY ACCESS // DROP ALERTS
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-[-0.02em]">
              Join the Monolith List.
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8] max-w-sm">
              First access to numbered drops, archive restocks, and lookbook
              previews. Unsubscribe anytime.
            </p>

            {subscribed ? (
              <p
                role="status"
                className="mt-5 inline-flex items-center gap-2 border border-[#D90429] bg-[#D90429]/15 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white"
              >
                <span className="h-1.5 w-1.5 bg-[#D90429]" aria-hidden="true" />
                Preference recorded — thank you for subscribing.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-5 max-w-md space-y-3">
                <div className="flex border border-[#3F3F46] focus-within:border-white transition-colors">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address for drop alerts
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ENTER YOUR EMAIL"
                    className="w-full bg-transparent px-4 py-3 font-mono text-xs text-white placeholder:text-[#A1A1AA] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#D90429] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#B00320] transition-colors shrink-0"
                  >
                    JOIN
                  </button>
                </div>
                <label className="flex items-start gap-2.5 text-[11px] text-[#D4D4D8] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#D90429]"
                  />
                  <span>
                    I consent to receive drop alert emails and accept the{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline text-white hover:text-[#FF4D6D]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </form>
            )}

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
                  <Link href="/contact" className="hover:text-[#FF4D6D]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/licenses" className="hover:text-[#FF4D6D]">
                    Licenses
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:text-[#FF4D6D]">
                    Admin Portal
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

        {/* Bottom Copyright + Ghost Watermark */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4D4D8]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.legalName}. ALL RIGHTS
            RESERVED.
          </p>
          <p>STRICTLY RED · BLACK · WHITE</p>
        </div>

        <div
          className="mt-6 select-none pointer-events-none text-center font-display text-[13vw] sm:text-[110px] lg:text-[148px] font-extrabold uppercase tracking-[-0.04em] leading-none text-white/[0.04]"
          aria-hidden="true"
        >
          KANTO WEARS
        </div>
      </div>
    </footer>
  );
}
