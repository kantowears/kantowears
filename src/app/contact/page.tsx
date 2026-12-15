import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { JsonLd } from "@/components/JsonLd";
import { getStoreConfig } from "@/lib/store-data";
import { BUSINESS_INFO } from "@/lib/business-info";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Client Concierge",
  description:
    "Reach KANTO LUXURY WEARS client concierge in Lekki Phase 1, Lagos for order inquiries, sizing guidance, returns, and studio hours.",
  alternates: {
    canonical: "/contact",
  },
};

export default async function ContactPage() {
  const config = await getStoreConfig();
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[960px] px-4 sm:px-8 py-16 focus:outline-none"
      >
        <div className="border-b border-[#DCE1EA] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              CLIENT CONCIERGE
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.02em]">
            Contact {BUSINESS_INFO.tradingName}
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-[#DCE1EA] p-8 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Business &amp; Concierge Details
            </h2>
            <p className="text-xs text-[#525866] leading-relaxed">
              For order inquiries, sizing guidance, returns, or privacy
              requests, contact our team directly.
            </p>
            <div className="pt-2 space-y-2.5 font-mono text-xs text-[#181A1F]">
              <p>
                <span className="text-[#525866]">BUSINESS: </span>
                {BUSINESS_INFO.legalName}
              </p>
              <p>
                <span className="text-[#525866]">ADDRESS: </span>
                {BUSINESS_INFO.address}
              </p>
              <p>
                <span className="text-[#525866]">CONTACT: </span>
                <a
                  href={`mailto:${BUSINESS_INFO.contactEmail}`}
                  className="underline hover:text-[#9E1B24]"
                >
                  {BUSINESS_INFO.contactEmail}
                </a>
              </p>
              <p>
                <span className="text-[#525866]">SUPPORT: </span>
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="underline hover:text-[#9E1B24]"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>
              </p>
              <p>
                <span className="text-[#525866]">PHONE: </span>
                {config.supportPhone}
              </p>
            </div>
          </div>

          <div className="border border-[#181A1F] bg-[#181A1F] text-white p-8 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Studio Hours
            </h2>
            {BUSINESS_INFO.hours.map((line) => (
              <p key={line} className="font-mono text-xs text-[#D4D4D8]">
                {line}
              </p>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
