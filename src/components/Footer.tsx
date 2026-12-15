"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";
import { openCookieSettings } from "@/components/CookieConsentBanner";
import { useCurrency } from "@/context/CurrencyContext";

type FooterSectionId = "storefront" | "kanto" | "legal";

interface FooterLinkItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export function Footer() {
  const { currency, setCurrency } = useCurrency();
  const [openSection, setOpenSection] = useState<FooterSectionId | null>(null);

  const toggleSection = (id: FooterSectionId) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const sections: Array<{
    id: FooterSectionId;
    title: string;
    items: FooterLinkItem[];
  }> = [
    {
      id: "storefront",
      title: "Storefront",
      items: [
        { label: "Shop All", href: "/shop" },
        { label: "Cuban Wear", href: "/category/cuban-wear" },
        { label: "Pants", href: "/category/pants" },
      ],
    },
    {
      id: "kanto",
      title: "KANTO",
      items: [
        { label: "About Brand", href: "/about" },
        { label: "FAQ", href: "/faq" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      id: "legal",
      title: "Legal",
      items: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms of Service", href: "/terms-of-service" },
        { label: "Refund Policy", href: "/refund-policy" },
        { label: "Cookie Policy", href: "/cookie-policy" },
        { label: "Cookie Preferences", onClick: openCookieSettings },
      ],
    },
  ];

  return (
    <footer className="w-full bg-[#181A1F] text-white border-t border-[#27272A] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-10 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#27272A]">
          {/* 1. Brand Identity + Contact Hierarchy */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#9E1B24]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4D4D8]">
                  ARCHITECTURAL STREET-EDITORIAL
                </span>
              </div>
              <Link href="/" className="mt-2 inline-block">
                <img
                  src="/images/kanto-logo.png"
                  alt={BUSINESS_INFO.tradingName}
                  className="h-9 sm:h-10 w-auto"
                />
                <span className="sr-only">{BUSINESS_INFO.tradingName}</span>
              </Link>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] max-w-sm">
                {BUSINESS_INFO.tagline}. Signature Cuban wear and tailored
                pants.
              </p>
            </div>

            <div className="mt-5 border-t border-[#27272A] pt-4 space-y-1 font-mono text-[11px] text-[#D4D4D8]">
              <p className="font-semibold text-white">
                {BUSINESS_INFO.legalName}
              </p>
              <p className="text-[#A1A1AA]">{BUSINESS_INFO.address}</p>
              <p>
                <a
                  href={`mailto:${BUSINESS_INFO.contactEmail}`}
                  className="underline hover:text-[#E0525E]"
                >
                  {BUSINESS_INFO.contactEmail}
                </a>{" "}
                ·{" "}
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="underline hover:text-[#E0525E]"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>{" "}
                · {BUSINESS_INFO.supportPhone}
              </p>
            </div>
          </div>

          {/* 2. Collapsible Accordion Navigation */}
          <div className="md:col-span-7 divide-y divide-[#27272A] border-y border-[#27272A] self-start">
            {sections.map((section) => {
              const isOpen = openSection === section.id;
              return (
                <div key={section.id}>
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isOpen}
                    aria-controls={`footer-panel-${section.id}`}
                    className="flex w-full items-center justify-between py-3.5 text-left font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:text-[#E0525E] transition-colors"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-[#9E1B24]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <ul
                      id={`footer-panel-${section.id}`}
                      className="pb-4 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4D4D8]"
                    >
                      {section.items.map((item) => (
                        <li key={item.label}>
                          {item.href ? (
                            <Link
                              href={item.href}
                              className="hover:text-[#E0525E] transition-colors"
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={item.onClick}
                              className="text-left uppercase underline hover:text-[#E0525E] transition-colors"
                            >
                              {item.label}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Bottom Copyright + Currency Selector */}
        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.legalName}. ALL RIGHTS
            RESERVED.
          </p>
          <div className="flex items-center gap-2" aria-label="Currency selector">
            <span>CURRENCY:</span>
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`px-2 py-0.5 border transition-colors ${
                currency === "NGN"
                  ? "border-[#9E1B24] bg-[#9E1B24] text-white"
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
                  ? "border-[#9E1B24] bg-[#9E1B24] text-white"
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
