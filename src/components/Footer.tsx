"use client";

import React, { useState } from "react";
import Link from "next/link";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full bg-[#0B0B0C] text-white border-t border-[#27272A] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#27272A]">
          {/* Newsletter */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
                EARLY ACCESS // DROP ALERTS
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-[-0.02em]">
              Join the Monolith List.
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] max-w-sm">
              First access to numbered drops, archive restocks, and private
              lookbook previews.
            </p>

            {subscribed ? (
              <p className="mt-5 inline-flex items-center gap-2 border border-[#D90429] bg-[#D90429]/10 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white">
                <span className="h-1.5 w-1.5 bg-[#D90429]" />
                Confirmed — You are on the Drop 05 list.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-5 flex max-w-md border border-[#27272A] focus-within:border-white transition-colors"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER YOUR EMAIL"
                  className="w-full bg-transparent px-4 py-3 font-mono text-xs text-white placeholder:text-[#71717A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#D90429] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#B00320] transition-colors shrink-0"
                >
                  JOIN
                </button>
              </form>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 font-mono text-xs uppercase tracking-[0.14em]">
            <div>
              <p className="text-[#71717A] mb-4">Collections</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/#lineup" className="hover:text-[#D90429]">
                    Drop 04 Lineup
                  </Link>
                </li>
                <li>
                  <Link href="/#lookbook" className="hover:text-[#D90429]">
                    Lookbook
                  </Link>
                </li>
                <li>
                  <Link href="/#archive" className="hover:text-[#D90429]">
                    Archive Pieces
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#71717A] mb-4">Client Care</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/auth" className="hover:text-[#D90429]">
                    Account / Orders
                  </Link>
                </li>
                <li>
                  <span className="text-[#A1A1AA]">Shipping & Returns</span>
                </li>
                <li>
                  <span className="text-[#A1A1AA]">Size Guide</span>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#71717A] mb-4">Studio</p>
              <ul className="space-y-2.5">
                <li>
                  <span className="text-[#A1A1AA]">Instagram</span>
                </li>
                <li>
                  <span className="text-[#A1A1AA]">X / Twitter</span>
                </li>
                <li>
                  <span className="text-[#A1A1AA]">Contact</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Oversized Ghosted Wordmark */}
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
          <span>© 2026 KANTO WEARS. ALL RIGHTS RESERVED.</span>
          <span>CRIMSON MONOLITH EDITION</span>
        </div>

        <div
          className="mt-8 select-none pointer-events-none text-center font-display font-extrabold uppercase tracking-[-0.04em] leading-none text-white/[0.04] text-[13vw] sm:text-[11vw] lg:text-[138px]"
          aria-hidden="true"
        >
          KANTO WEARS
        </div>
      </div>
    </footer>
  );
}
