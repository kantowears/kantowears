import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { JsonLd } from "@/components/JsonLd";
import { FAQ_ITEMS } from "@/data/faq";
import { BUSINESS_INFO } from "@/lib/business-info";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ)",
  description:
    "Answers about KANTO LUXURY WEARS sizing, limited-run drops, guest checkout, order tracking, international shipping, garment care, and returns.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "FAQ — KANTO LUXURY WEARS",
    description:
      "Everything you need to know about KANTO WEARS sizing, shipping, order tracking, returns, and garment care.",
    url: "/faq",
    type: "website",
  },
};

export default function FaqPage() {
  const categories = Array.from(new Set(FAQ_ITEMS.map((item) => item.category)));

  const faqSchema = buildFaqSchema(FAQ_ITEMS);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <JsonLd data={[faqSchema, breadcrumbSchema]} />
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[960px] px-4 sm:px-8 py-14 lg:py-16 focus:outline-none"
      >
        {/* Breadcrumb */}
        <nav
          className="mb-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#525866]"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-[#9E1B24]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#181A1F]">FAQ</span>
        </nav>

        <header className="border-b border-[#DCE1EA] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              CLIENT CARE // KNOWLEDGE BASE
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em]">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#525866] max-w-2xl">
            Direct answers on {BUSINESS_INFO.tradingName} drops, architectural
            sizing, guest checkout, order tracking, delivery, and garment care.
          </p>
        </header>

        <div className="mt-10 space-y-10">
          {categories.map((category) => {
            const items = FAQ_ITEMS.filter((i) => i.category === category);
            return (
              <section key={category} aria-labelledby={`faq-${category}`}>
                <h2
                  id={`faq-${category}`}
                  className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#9E1B24] mb-4"
                >
                  {category}
                </h2>
                <div className="divide-y divide-[#DCE1EA] border-y border-[#DCE1EA]">
                  {items.map((item) => (
                    <details
                      key={item.question}
                      className="group py-5"
                      open
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg sm:text-xl font-bold text-[#181A1F] hover:text-[#9E1B24] transition-colors">
                        <span>{item.question}</span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-sm text-[#525866] group-open:rotate-45 transition-transform"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[#3F3F46] max-w-3xl">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Helpful Links / CTA */}
        <section className="mt-14 border border-[#181A1F] bg-[#181A1F] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E1B24]">
              STILL NEED ASSISTANCE?
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase">
              Speak With Client Concierge
            </h2>
            <p className="mt-1 text-xs text-[#D4D4D8]">
              {BUSINESS_INFO.contactEmail} · {BUSINESS_INFO.supportEmail}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/track-order"
              className="border border-white px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-white hover:text-[#181A1F] transition-colors"
            >
              Track Order
            </Link>
            <Link
              href="/contact"
              className="bg-[#9E1B24] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#7D141C] transition-colors"
            >
              Contact Studio
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}

