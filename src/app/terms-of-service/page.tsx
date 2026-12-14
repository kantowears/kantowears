import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BUSINESS_INFO } from "@/lib/business-info";

export const metadata: Metadata = {
  title: "Terms of Service — KANTO LUXURY WEARS",
  description:
    "Terms and conditions governing purchases and use of the KANTO LUXURY WEARS storefront.",
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      eyebrow="LEGAL // STOREFRONT TERMS"
      title="Terms of Service"
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or placing an order on {BUSINESS_INFO.legalName}, you
          agree to these Terms of Service, our{" "}
          <Link
            href="/privacy-policy"
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            Privacy Policy
          </Link>
          , and our{" "}
          <Link
            href="/refund-policy"
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            Refund Policy
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          2. Pricing &amp; Transparency (No Hidden Fees)
        </h2>
        <p>
          All garment prices are displayed clearly in the storefront currency
          before you enter checkout. Applicable delivery fees are calculated and
          shown upfront in your cart and order review before you submit an
          order. We do not add undisclosed handling, service, or checkout
          surcharges.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          3. Orders &amp; Availability
        </h2>
        <p>
          Placing an order reserves available stock at the time of submission.
          In the rare event of a stock discrepancy or pricing error, we will
          notify you promptly and issue a full refund if the order cannot be
          fulfilled.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          4. Intellectual Property
        </h2>
        <p>
          All brand marks, product designs, copy, and studio photography on this
          site belong to {BUSINESS_INFO.legalName} or are used under license.
          Third-party font and icon licenses are documented on our{" "}
          <Link
            href="/licenses"
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            Licenses
          </Link>{" "}
          page.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          5. Limitation of Liability &amp; Governing Law
        </h2>
        <p>
          To the maximum extent permitted by law, {BUSINESS_INFO.legalName} is
          not liable for indirect or consequential damages arising from delays
          outside our reasonable control. These terms are governed by the laws
          of {BUSINESS_INFO.jurisdiction}.
        </p>
      </section>
    </LegalPageLayout>
  );
}
