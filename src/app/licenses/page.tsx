import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BUSINESS_INFO } from "@/lib/business-info";

export const metadata: Metadata = {
  title: "Licenses & Attributions — KANTO LUXURY WEARS",
  description:
    "Font, icon, and image asset licenses used by KANTO LUXURY WEARS.",
};

export default function LicensesPage() {
  return (
    <LegalPageLayout
      eyebrow="COMPLIANCE // ASSET LICENSING"
      title="Fonts, Images &amp; Software Licenses"
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          1. Typography Licenses
        </h2>
        <p>
          All storefront typefaces are loaded and self-hosted at build time via{" "}
          <code>next/font/google</code> under open-source licenses:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Cormorant Garamond</strong> — Licensed under the{" "}
            <a
              href="https://scripts.sil.org/OFL"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#181A1F] hover:text-[#9E1B24]"
            >
              SIL Open Font License 1.1 (OFL-1.1)
            </a>
            .
          </li>
          <li>
            <strong>Plus Jakarta Sans</strong> — Licensed under the{" "}
            <a
              href="https://scripts.sil.org/OFL"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#181A1F] hover:text-[#9E1B24]"
            >
              SIL Open Font License 1.1 (OFL-1.1)
            </a>
            .
          </li>
          <li>
            <strong>JetBrains Mono</strong> — Licensed under the{" "}
            <a
              href="https://scripts.sil.org/OFL"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#181A1F] hover:text-[#9E1B24]"
            >
              SIL Open Font License 1.1 (OFL-1.1)
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          2. Photography &amp; Visual Assets
        </h2>
        <p>
          Product photography, campaign lookbook imagery, and brand icons
          located in <code>public/images/</code> and <code>public/icons/</code>{" "}
          are proprietary studio assets owned by or commercially licensed to{" "}
          {BUSINESS_INFO.legalName} for storefront display. Unauthorized
          redistribution or commercial reuse is prohibited.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          3. UI Icons &amp; Third-Party Packages
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Lucide Icons (lucide-react):</strong> ISC License.
          </li>
          <li>
            <strong>Next.js &amp; React:</strong> MIT License.
          </li>
          <li>
            <strong>Tailwind CSS:</strong> MIT License.
          </li>
        </ul>
      </section>
    </LegalPageLayout>
  );
}
