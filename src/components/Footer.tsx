"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { openCookieSettings } from "@/components/CookieConsentBanner";
import { useCurrency } from "@/context/CurrencyContext";
import { KantoLogo } from "@/components/KantoLogo";

const QUICK_LINKS = [
  { label: "New Arrivals", href: "/#collections" },
  { label: "Kuban Shirts", href: "/category/cuban-wear" },
  { label: "Tailored Pants", href: "/category/pants" },
  { label: "Shoes", href: "/shop?q=shoes" },
  { label: "Accessories", href: "/shop?q=accessories" },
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
  const { currency, setCurrency } = useCurrency();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full bg-[#0A0A0A] text-white overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Column 1: Brand Identity & Socials */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <KantoLogo variant="dark" showTagline />
            </Link>

            <p className="text-xs leading-relaxed text-white/70 max-w-xs">
              KANTO is a premium fashion brand crafted for modern men who dress
              with purpose.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-4 pt-1 text-white/80">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="hover:text-[#C41212] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="hover:text-[#C41212] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="hover:text-[#C41212] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="hover:text-[#C41212] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16.6 5.8A4.3 4.3 0 0 1 15 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 0 0-.8-.1 5.7 5.7 0 1 0 5.7 5.7V9.4a7.3 7.3 0 0 0 4.3 1.4V7.7a4.3 4.3 0 0 1-2.7-1.9z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="hover:text-[#C41212] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.2 3h3l-6.6 7.5L22.4 21h-6.1l-4.8-6.2L6 21H3l7-8L2.6 3h6.2l4.3 5.7L18.2 3zm-1.1 16.2h1.7L7.9 4.7H6.1l11 14.5z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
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
          <div className="lg:col-span-2">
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

          {/* Column 4: Join Our Community */}
          <div className="lg:col-span-4 space-y-3.5">
            <h3 className="text-xs font-bold text-white tracking-wide">
              Join Our Community
            </h3>
            <p className="text-xs text-white/70">
              Get exclusive offers and updates.
            </p>

            <form onSubmit={handleSubscribe} className="flex max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="w-full rounded-l bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-[#6B7280] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex items-center justify-center rounded-r bg-[#C41212] hover:bg-[#9E0E0E] px-3.5 text-white transition-colors shrink-0"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {subscribed && (
              <p className="text-[11px] text-emerald-400">
                Thank you for joining the KANTO community.
              </p>
            )}

            {/* Compact Currency Switcher */}
            <div className="pt-2 flex items-center gap-2 text-[11px] text-white/60">
              <span>Currency:</span>
              <button
                type="button"
                onClick={() => setCurrency("NGN")}
                className={`px-2 py-0.5 rounded border transition-colors ${
                  currency === "NGN"
                    ? "border-[#C41212] bg-[#C41212] text-white"
                    : "border-white/20 text-white/70 hover:border-white"
                }`}
              >
                NGN (₦)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-2 py-0.5 rounded border transition-colors ${
                  currency === "USD"
                    ? "border-[#C41212] bg-[#C41212] text-white"
                    : "border-white/20 text-white/70 hover:border-white"
                }`}
              >
                USD ($)
              </button>
            </div>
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
