"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";

/**
 * Auth UI Shell — Crimson Monolith Design System
 * Handoff note for Auth Agent:
 * Wire form submission, OAuth providers, and session redirects here.
 */
export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "signup" && !acceptedPolicy) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex items-center justify-center px-4 py-16 bg-[#F2F4F8] focus:outline-none"
      >
        <div className="w-full max-w-md border border-[#181A1F] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              KANTO WEARS // MEMBER ACCESS
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            {mode === "signin" ? "Sign In" : "Create Account"}
          </h1>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 border-b border-[#DCE1EA]">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setSubmitted(false);
              }}
              className={`pb-3 font-mono text-xs uppercase tracking-[0.16em] border-b-2 transition-colors ${
                mode === "signin"
                  ? "border-[#9E1B24] text-[#181A1F] font-semibold"
                  : "border-transparent text-[#525866]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setSubmitted(false);
              }}
              className={`pb-3 font-mono text-xs uppercase tracking-[0.16em] border-b-2 transition-colors ${
                mode === "signup"
                  ? "border-[#9E1B24] text-[#181A1F] font-semibold"
                  : "border-transparent text-[#525866]"
              }`}
            >
              Register
            </button>
          </div>

          {submitted ? (
            <div className="mt-6 border border-[#181A1F] bg-[#F2F4F8] p-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#181A1F]">
                Auth Shell Ready
              </p>
              <p className="mt-1 text-xs text-[#525866]">
                Design shell captured for <span className="font-mono">{email}</span>.
                Connect your auth provider handler in{" "}
                <code className="font-mono text-[#9E1B24]">src/app/auth/page.tsx</code>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@kantoluxuryfashion.shop"
                  className="mt-1.5 w-full border border-[#DCE1EA] px-3.5 py-3 text-sm focus:border-[#181A1F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full border border-[#DCE1EA] px-3.5 py-3 text-sm focus:border-[#181A1F] focus:outline-none"
                />
              </div>

              {mode === "signup" && (
                <label className="flex items-start gap-2.5 text-xs text-[#27272A] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={acceptedPolicy}
                    onChange={(e) => setAcceptedPolicy(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E1B24]"
                  />
                  <span>
                    I agree to the{" "}
                    <Link
                      href="/terms-of-service"
                      className="underline text-[#181A1F] hover:text-[#9E1B24]"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline text-[#181A1F] hover:text-[#9E1B24]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="w-full bg-[#181A1F] py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#9E1B24] transition-colors"
              >
                {mode === "signin" ? "Enter Archive →" : "Create Access →"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#DCE1EA] pt-4 text-center">
            <Link
              href="/"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866] hover:text-[#9E1B24]"
            >
              ← Return to Storefront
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
