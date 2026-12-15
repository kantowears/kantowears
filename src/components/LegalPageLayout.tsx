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
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[920px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <nav
          aria-label="Legal navigation"
          className="mb-8 flex flex-wrap items-center gap-4 border-b border-[#DCE1EA] pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]"
        >
          <Link href="/privacy-policy" className="hover:text-[#9E1B24]">
            Privacy Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/terms-of-service" className="hover:text-[#9E1B24]">
            Terms of Service
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/refund-policy" className="hover:text-[#9E1B24]">
            Refund Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/cookie-policy" className="hover:text-[#9E1B24]">
            Cookie Policy
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/licenses" className="hover:text-[#9E1B24]">
            Licenses
          </Link>
        </nav>

        <header className="border-b border-[#DCE1EA] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              {eyebrow}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] text-[#181A1F]">
            {title}
          </h1>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-[#525866]">
            Last Updated: {lastUpdated} · {BUSINESS_INFO.legalName}
          </p>
        </header>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#27272A]">
          {children}
        </div>

        <aside className="mt-12 border border-[#181A1F] bg-[#F2F4F8] p-6 space-y-2 text-xs">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#181A1F]">
            Business & Compliance Contact
          </p>
          <p className="font-semibold text-[#181A1F]">
            {BUSINESS_INFO.legalName}
          </p>
          <p className="text-[#525866]">{BUSINESS_INFO.address}</p>
          <p className="font-mono text-[#181A1F]">
            Contact:{" "}
            <a
              href={`mailto:${BUSINESS_INFO.contactEmail}`}
              className="underline hover:text-[#9E1B24]"
            >
              {BUSINESS_INFO.contactEmail}
            </a>{" "}
            · Support:{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="underline hover:text-[#9E1B24]"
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
