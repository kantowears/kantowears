import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BUSINESS_INFO } from "@/lib/business-info";

export const metadata: Metadata = {
  title: "Privacy Policy — KANTO LUXURY WEARS",
  description:
    "How KANTO LUXURY WEARS collects, uses, stores, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout eyebrow="LEGAL // DATA PROTECTION" title="Privacy Policy">
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          1. Who We Are
        </h2>
        <p>
          {BUSINESS_INFO.legalName} (&ldquo;KANTO WEARS&rdquo;, &ldquo;we&rdquo;,
          &ldquo;us&rdquo;) operates this storefront from{" "}
          {BUSINESS_INFO.address}. We are committed to handling your personal
          information transparently and collecting only the data strictly
          necessary to fulfill your orders and respond to your inquiries.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          2. Data We Collect &amp; Why
        </h2>
        <p>
          We practice strict data minimization. We do not require account
          registration to browse or purchase, and we do not collect unnecessary
          demographic or behavioral profiling data.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Order &amp; Delivery Details (Checkout):</strong> Full name,
            email address, phone number, street address, city, state, and
            optional delivery notes. Used solely to process your order, reserve
            inventory, send order confirmation emails, and coordinate courier
            delivery.
          </li>
          <li>
            <strong>Order Tracking:</strong> Order reference and verification
            email or phone number to display current fulfillment status.
          </li>
          <li>
            <strong>Newsletter / Drop Alerts (Optional):</strong> Email address,
            only when you explicitly opt in via the newsletter checkbox.
          </li>
          <li>
            <strong>Essential Browser Storage:</strong> Local storage for your
            shopping bag (<code>kanto_wears_bag_v1</code>) and cookie consent
            preference (<code>kanto_cookie_consent_v1</code>).
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          3. Third-Party Service Providers
        </h2>
        <p>
          We do not sell or rent your personal data. We share data only with
          essential infrastructure providers operating under confidentiality
          obligations:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Database &amp; Media Storage:</strong> PostgreSQL and
            Supabase Storage (server-side) for order records and product media.
          </li>
          <li>
            <strong>Transactional Email:</strong> Resend (when configured) to
            deliver order confirmations.
          </li>
          <li>
            <strong>Typography:</strong> Fonts (Cormorant Garamond, Plus Jakarta
            Sans, JetBrains Mono) are self-hosted by Next.js at build time—no
            runtime tracking requests are sent to external font CDNs.
          </li>
        </ul>
        <p>
          We do not run third-party advertising pixels, behavioral trackers, or
          session-replay SDKs.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          4. Data Retention &amp; Security
        </h2>
        <p>
          Order records are retained as long as necessary for order fulfillment,
          customer support, returns, and applicable tax or accounting
          obligations. Administrative access is protected by HTTP-only signed
          session cookies and hashed credentials.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          5. Your Rights
        </h2>
        <p>
          You may request access to, correction of, or deletion of your personal
          data, or withdraw marketing consent at any time by emailing{" "}
          <a
            href={`mailto:${BUSINESS_INFO.privacyEmail}`}
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            {BUSINESS_INFO.privacyEmail}
          </a>{" "}
          or{" "}
          <a
            href={`mailto:${BUSINESS_INFO.supportEmail}`}
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            {BUSINESS_INFO.supportEmail}
          </a>
          . You can also review our{" "}
          <Link
            href="/cookie-policy"
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            Cookie Policy
          </Link>{" "}
          to manage storage preferences.
        </p>
      </section>
    </LegalPageLayout>
  );
}
