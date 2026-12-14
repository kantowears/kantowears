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
              <p className="text-[#71717A] mb-4">Storefront</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/shop" className="hover:text-[#D90429]">
                    Shop All
                  </Link>
                </li>
                <li>
                  <Link href="/category/outerwear" className="hover:text-[#D90429]">
                    Outerwear
                  </Link>
                </li>
                <li>
                  <Link href="/category/tops" className="hover:text-[#D90429]">
                    Tops
                  </Link>
                </li>
                <li>
                  <Link href="/category/bottoms" className="hover:text-[#D90429]">
                    Bottoms
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#71717A] mb-4">Client Care</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/track-order" className="hover:text-[#D90429]">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-[#D90429]">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-[#D90429]">
                    Guest Checkout
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[#71717A] mb-4">KANTO</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/about" className="hover:text-[#D90429]">
                    About Brand
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#D90429]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="text-[#71717A] hover:text-[#D90429]">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Ghost Watermark */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717A]">
          <p>© {new Date().getFullYear()} KANTO LUXURY WEARS. ALL RIGHTS RESERVED.</p>
          <p>STRICTLY RED · BLACK · WHITE</p>
        </div>

        <div
          className="mt-6 select-none pointer-events-none text-center font-display text-[13vw] sm:text-[110px] lg:text-[148px] font-extrabold uppercase tracking-[-0.04em] leading-none text-white/[0.04]"
          aria-hidden="true"
        >
          KANTO WEARS
        </div>
      </div>
    </footer>
  );
}
