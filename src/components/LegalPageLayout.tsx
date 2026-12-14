import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { BUSINESS_INFO } from "@/lib/business-info";

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export function LegalPageLayout({
  eyebrow,
  title,
  lastUpdated = BUSINESS_INFO.lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[920px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <nav
          aria-label="Legal navigation"
          className="mb-8 flex flex-wrap items-center gap-4 border-b border-[#E5E5E7] pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]"
        >
          <Link href="/privacy-policy" className="hover:text-[#D90429]">
            Privacy Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/terms-of-service" className="hover:text-[#D90429]">
            Terms of Service
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/refund-policy" className="hover:text-[#D90429]">
            Refund Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/cookie-policy" className="hover:text-[#D90429]">
            Cookie Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/licenses" className="hover:text-[#D90429]">
            Licenses
          </Link>
        </nav>

        <header className="border-b border-[#E5E5E7] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              {eyebrow}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]">
            {title}
          </h1>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
            Last Updated: {lastUpdated} · {BUSINESS_INFO.legalName}
          </p>
        </header>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#27272A]">
          {children}
        </div>

        <aside className="mt-12 border border-[#0B0B0C] bg-[#F5F5F6] p-6 space-y-2 text-xs">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C]">
            Business & Compliance Contact
          </p>
          <p className="font-semibold text-[#0B0B0C]">
            {BUSINESS_INFO.legalName}
          </p>
          <p className="text-[#52525B]">{BUSINESS_INFO.address}</p>
          <p className="font-mono text-[#0B0B0C]">
            Email:{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="underline hover:text-[#D90429]"
            >
              {BUSINESS_INFO.supportEmail}
            </a>{" "}
            · Phone: {BUSINESS_INFO.supportPhone}
          </p>
        </aside>
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
