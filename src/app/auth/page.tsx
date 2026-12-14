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
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex items-center justify-center px-4 py-16 bg-[#F5F5F6] focus:outline-none"
      >
        <div className="w-full max-w-md border border-[#0B0B0C] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              KANTO WEARS // MEMBER ACCESS
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            {mode === "signin" ? "Sign In" : "Create Account"}
          </h1>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 border-b border-[#E5E5E7]">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setSubmitted(false);
              }}
              className={`pb-3 font-mono text-xs uppercase tracking-[0.16em] border-b-2 transition-colors ${
                mode === "signin"
                  ? "border-[#D90429] text-[#0B0B0C] font-semibold"
                  : "border-transparent text-[#52525B]"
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
                  ? "border-[#D90429] text-[#0B0B0C] font-semibold"
                  : "border-transparent text-[#52525B]"
              }`}
            >
              Register
            </button>
          </div>

          {submitted ? (
            <div className="mt-6 border border-[#0B0B0C] bg-[#F5F5F6] p-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0B0B0C]">
                Auth Shell Ready
              </p>
              <p className="mt-1 text-xs text-[#52525B]">
                Design shell captured for <span className="font-mono">{email}</span>.
                Connect your auth provider handler in{" "}
                <code className="font-mono text-[#D90429]">src/app/auth/page.tsx</code>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@kantowears.com"
                  className="mt-1.5 w-full border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]"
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
                  className="mt-1.5 w-full border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
              </div>

              {mode === "signup" && (
                <label className="flex items-start gap-2.5 text-xs text-[#27272A] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={acceptedPolicy}
                    onChange={(e) => setAcceptedPolicy(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#D90429]"
                  />
                  <span>
                    I agree to the{" "}
                    <Link
                      href="/terms-of-service"
                      className="underline text-[#0B0B0C] hover:text-[#D90429]"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline text-[#0B0B0C] hover:text-[#D90429]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="w-full bg-[#0B0B0C] py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors"
              >
                {mode === "signin" ? "Enter Archive →" : "Create Access →"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#E5E5E7] pt-4 text-center">
            <Link
              href="/"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B] hover:text-[#D90429]"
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
