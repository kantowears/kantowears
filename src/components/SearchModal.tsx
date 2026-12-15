"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Product } from "@/types/store";

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useCart();
  const { formatPrice } = useCurrency();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/store/products?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setResults(data.products || []);
        }
      } catch {
        // Ignore abort errors
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#181A1F]/70 backdrop-blur-[2px] pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Kanto Wears"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl border border-[#181A1F] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#181A1F] pb-3">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search outerwear, shirts, SKU..."
            className="w-full bg-transparent text-base sm:text-lg font-medium text-[#181A1F] placeholder:text-[#525866] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="ml-4 font-mono text-xs uppercase tracking-[0.14em] text-[#525866] hover:text-[#9E1B24]"
          >
            [ESC]
          </button>
        </div>

        <div className="mt-5 max-h-[380px] overflow-y-auto divide-y divide-[#DCE1EA]">
          {loading ? (
            <p className="py-8 text-center font-mono text-xs uppercase tracking-[0.14em] text-[#525866]">
              Searching catalogue...
            </p>
          ) : results.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs uppercase tracking-[0.14em] text-[#525866]">
              No matching garments found.
            </p>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                onClick={closeSearch}
                className="flex items-center justify-between py-3 hover:bg-[#F2F4F8] px-2 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-11 object-cover object-top bg-[#F2F4F8] border border-[#DCE1EA]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#181A1F]">
                      {item.name}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866]">
                      {item.category} · {item.colorway}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-[#181A1F]">
                  {formatPrice(item.price)}
                </span>
              </Link>
            ))
          )}
        </div>

        <div className="mt-4 border-t border-[#DCE1EA] pt-3 flex justify-end">
          <Link
            href={`/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`}
            onClick={closeSearch}
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#181A1F] hover:text-[#9E1B24]"
          >
            View All Results in Shop →
          </Link>
        </div>
      </div>
    </div>
  );
}
