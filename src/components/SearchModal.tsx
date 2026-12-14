"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.colorway.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0B0B0C]/70 backdrop-blur-[2px] pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Kanto Wears"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl border border-[#0B0B0C] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#0B0B0C] pb-3">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search outerwear, shirts, SKU..."
            className="w-full bg-transparent text-base sm:text-lg font-medium text-[#0B0B0C] placeholder:text-[#52525B] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="ml-4 font-mono text-xs uppercase tracking-[0.14em] text-[#52525B] hover:text-[#D90429]"
          >
            [ESC]
          </button>
        </div>

        <div className="mt-5 max-h-[380px] overflow-y-auto divide-y divide-[#E5E5E7]">
          {results.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
              No matching garments found.
            </p>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                onClick={closeSearch}
                className="flex items-center justify-between py-3 hover:bg-[#F5F5F6] px-2 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-11 object-cover object-top bg-[#F5F5F6] border border-[#E5E5E7]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0B0B0C]">
                      {item.name}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
                      {item.category} · {item.colorway}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-[#0B0B0C]">
                  ${item.price}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
