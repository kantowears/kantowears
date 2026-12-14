"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export const COOKIE_CONSENT_KEY = "kanto_cookie_consent_v1";
export const OPEN_COOKIE_SETTINGS_EVENT = "kanto:open-cookie-settings";

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY);
        if (!saved) {
          setVisible(true);
        } else {
          const parsed = JSON.parse(saved) as Partial<CookieConsentState>;
          setPreferences(Boolean(parsed.preferences));
          setAnalytics(Boolean(parsed.analytics));
        }
      } catch {
        setVisible(true);
      }
    }, 0);

    const handleOpen = () => {
      setVisible(true);
      setShowCustomize(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    };
  }, []);

  const saveConsent = (nextPreferences: boolean, nextAnalytics: boolean) => {
    const payload: CookieConsentState = {
      essential: true,
      preferences: nextPreferences,
      analytics: nextAnalytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
    setPreferences(nextPreferences);
    setAnalytics(nextAnalytics);
    setVisible(false);
    setShowCustomize(false);
  };

  if (!visible) return null;

  return (
    <section
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[#0B0B0C] bg-white text-[#0B0B0C]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C]">
                Cookie &amp; Storage Preferences
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#52525B]">
              We use strictly necessary browser storage to keep your shopping
              bag and consent choices working. Optional cookies are off by
              default and only enabled if you opt in. Read our{" "}
              <Link
                href="/cookie-policy"
                className="underline text-[#0B0B0C] hover:text-[#D90429]"
              >
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                className="underline text-[#0B0B0C] hover:text-[#D90429]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowCustomize((prev) => !prev)}
              aria-expanded={showCustomize}
              className="border border-[#0B0B0C] bg-white px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] hover:bg-[#F5F5F6] transition-colors"
            >
              {showCustomize ? "Hide Options" : "Customize"}
            </button>
            <button
              type="button"
              onClick={() => saveConsent(false, false)}
              className="border border-[#0B0B0C] bg-white px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] hover:bg-[#F5F5F6] transition-colors"
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={() => saveConsent(true, true)}
              className="border border-[#0B0B0C] bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#D90429] hover:border-[#D90429] transition-colors"
            >
              Accept All
            </button>
          </div>
        </div>

        {showCustomize && (
          <div className="mt-5 border-t border-[#E5E5E7] pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-[#E5E5E7] bg-[#F5F5F6] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                  Strictly Necessary
                </span>
                <span className="font-mono text-[11px] uppercase text-[#52525B]">
                  Always On
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#52525B]">
                Required for shopping bag state, admin authentication, and
                saving your consent choice.
              </p>
            </div>

            <label className="border border-[#E5E5E7] bg-white p-3.5 flex flex-col justify-between cursor-pointer hover:border-[#0B0B0C]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                  Preferences
                </span>
                <input
                  type="checkbox"
                  checked={preferences}
                  onChange={(e) => setPreferences(e.target.checked)}
                  className="h-4 w-4 accent-[#D90429]"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#52525B]">
                Remembers non-essential UI preferences such as app install
                prompt dismissal.
              </p>
            </label>

            <label className="border border-[#E5E5E7] bg-white p-3.5 flex flex-col justify-between cursor-pointer hover:border-[#0B0B0C]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                  Analytics
                </span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-[#D90429]"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#52525B]">
                Currently unused; reserved only for privacy-safe store metrics
                if enabled in the future.
              </p>
            </label>

            <div className="md:col-span-3 flex justify-end">
              <button
                type="button"
                onClick={() => saveConsent(preferences, analytics)}
                className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#D90429] transition-colors"
              >
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
