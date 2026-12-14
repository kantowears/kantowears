import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Cookie Policy — KANTO LUXURY WEARS",
  description:
    "Details on essential cookies and local storage used by KANTO LUXURY WEARS.",
};

export default function CookiePolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="LEGAL // COOKIES & STORAGE"
      title="Cookie Policy"
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          1. How We Use Cookies &amp; Local Storage
        </h2>
        <p>
          KANTO LUXURY WEARS uses minimal browser storage solely to keep your
          shopping bag working, remember your consent choices, and secure admin
          sessions. We do not use advertising cookies or cross-site tracking
          pixels.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          2. Categories of Storage Used
        </h2>
        <div className="overflow-x-auto border border-[#E5E5E7]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F5F6] border-b border-[#E5E5E7] font-mono uppercase text-[#0B0B0C]">
              <tr>
                <th className="px-4 py-3">Key / Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E7]">
              <tr>
                <td className="px-4 py-3 font-mono">kanto_wears_bag_v1</td>
                <td className="px-4 py-3">localStorage</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">
                  Preserves items in your shopping bag across page loads.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono">kanto_cookie_consent_v1</td>
                <td className="px-4 py-3">localStorage</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">
                  Stores your cookie &amp; privacy consent preference.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono">
                  kanto_pwa_install_dismissed
                </td>
                <td className="px-4 py-3">localStorage</td>
                <td className="px-4 py-3">Preferences</td>
                <td className="px-4 py-3">
                  Remembers if you dismissed the app install prompt.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono">kanto_admin_session</td>
                <td className="px-4 py-3">HTTP-Only Cookie</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">
                  Authenticates authorized store administrators on /admin.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold uppercase text-[#0B0B0C]">
          3. Managing Your Preferences
        </h2>
        <p>
          You can update or withdraw your consent at any time using the{" "}
          <strong>Cookie Preferences</strong> button in the site footer, or by
          clearing site data in your browser settings. For more details, see our{" "}
          <Link
            href="/privacy-policy"
            className="underline text-[#0B0B0C] hover:text-[#D90429]"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
