import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BUSINESS_INFO } from "@/lib/business-info";

export const metadata: Metadata = {
  title: "Refund Policy — KANTO LUXURY WEARS",
  description:
    "Return, exchange, and refund terms for orders placed with KANTO LUXURY WEARS.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="CLIENT CARE // RETURNS & REFUNDS"
      title="Refund Policy"
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          1. 14-Day Return Window
        </h2>
        <p>
          You may request a return or size exchange within{" "}
          <strong>14 calendar days</strong> of receiving your order. Items must
          be unworn, unwashed, unaltered, and returned with all original tags
          and packaging intact.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          2. How to Initiate a Return
        </h2>
        <p>
          Email{" "}
          <a
            href={`mailto:${BUSINESS_INFO.supportEmail}`}
            className="underline text-[#181A1F] hover:text-[#9E1B24]"
          >
            {BUSINESS_INFO.supportEmail}
          </a>{" "}
          with your Order Reference (e.g. <code>KNT-2026-XXXXXX</code>), the
          item(s) you wish to return, and whether you prefer a refund or size
          exchange. Our studio team will provide return dispatch instructions
          within 1–2 business days.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          3. Refund Processing &amp; Timeline
        </h2>
        <p>
          Once your returned garment is received and inspected at our studio (
          {BUSINESS_INFO.address}), we will notify you by email. Approved
          refunds are issued to your original payment method within{" "}
          <strong>5–10 business days</strong>. Original delivery fees are
          non-refundable unless the return is due to a defective or incorrect
          item.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#181A1F]">
          4. Damaged or Incorrect Items
        </h2>
        <p>
          If you receive an item that is damaged or does not match your order,
          contact us within 48 hours of delivery with your Order Reference and a
          photo of the issue. We will cover return shipping and arrange a
          replacement or full refund including delivery fees.
        </p>
      </section>
    </LegalPageLayout>
  );
}
