import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { getStoreConfig } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const config = await getStoreConfig();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[960px] px-4 sm:px-8 py-16">
        <div className="border-b border-[#E5E5E7] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              CLIENT CONCIERGE
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.02em]">
            Contact KANTO
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-[#E5E5E7] p-8 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Direct Concierge
            </h2>
            <p className="text-xs text-[#52525B] leading-relaxed">
              For order inquiries, sizing guidance, or private styling
              appointments, reach our team directly.
            </p>
            <div className="pt-2 space-y-2 font-mono text-xs">
              <p>
                <span className="text-[#52525B]">EMAIL: </span>
                {config.supportEmail}
              </p>
              <p>
                <span className="text-[#52525B]">PHONE: </span>
                {config.supportPhone}
              </p>
            </div>
          </div>

          <div className="border border-[#0B0B0C] bg-[#0B0B0C] text-white p-8 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Studio Hours
            </h2>
            <p className="font-mono text-xs text-[#A1A1AA]">
              MONDAY – FRIDAY: 09:00 – 18:00 WAT
            </p>
            <p className="font-mono text-xs text-[#A1A1AA]">
              SATURDAY: 10:00 – 16:00 WAT
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
