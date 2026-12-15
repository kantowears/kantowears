import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbSchema } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Brand",
  description:
    "Discover KANTO LUXURY WEARS — an independent Lagos-based architectural menswear fashion house built in red, black, and white.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About Brand", path: "/about" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1100px] px-4 sm:px-8 py-16 space-y-10 focus:outline-none"
      >
        <div className="border-b border-[#DCE1EA] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              BRAND MANIFESTO
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em]">
            KANTO LUXURY WEARS
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="aspect-[3/4] overflow-hidden border border-[#DCE1EA] bg-[#F2F4F8]">
            <img
              src="/images/catalogue/kanto-burgundy-knit-cuban.jpg"
              alt="KANTO LUXURY WEARS Editorial"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-5 text-sm leading-relaxed text-[#525866]">
            <p className="text-[#181A1F] font-semibold text-base">
              Built in contrast. Cut in Red, Black, and White.
            </p>
            <p>
              KANTO LUXURY WEARS is an independent contemporary fashion house
              focused on signature Cuban wear and precision-tailored pants.
            </p>
            <p>
              Every drop is produced in limited quantities with strict attention
              to fabric weight, hardware finish, and unmistakable visual
              presence.
            </p>
            <Link
              href="/shop"
              className="inline-flex bg-[#181A1F] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#9E1B24] transition-colors"
            >
              Explore Current Drop →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
