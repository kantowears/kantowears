"use client";

import React, { useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { ProductCategory } from "@/types/store";
import { ProductCard } from "./ProductCard";

const CATEGORIES: ProductCategory[] = [
  "ALL",
  "OUTERWEAR",
  "TOPS",
  "BOTTOMS",
  "ACCESSORIES",
];

type SortOrder = "featured" | "price-asc" | "price-desc";

interface ProductGridProps {
  activeCategory: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
}

export function ProductGrid({
  activeCategory,
  onCategoryChange,
}: ProductGridProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === "ALL"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

    if (sortOrder === "price-asc") {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === "price-desc") {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [activeCategory, sortOrder]);

  return (
    <section
      id="lineup"
      className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5E5E7] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              SEASON 04 LINEUP
            </span>
          </div>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]">
            New Arrivals
          </h2>
        </div>

        {/* Sort Control */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="sort-select"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]"
          >
            Sort
          </label>
          <select
            id="sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="border border-[#E5E5E7] bg-white px-3 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs (Crimson Active Underline) */}
      <div
        className="mt-6 flex flex-wrap items-center gap-6 sm:gap-8 border-b border-[#E5E5E7]"
        role="tablist"
        aria-label="Product categories"
      >
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(category)}
              className={`relative pb-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                active
                  ? "font-semibold text-[#0B0B0C]"
                  : "text-[#52525B] hover:text-[#0B0B0C]"
              }`}
            >
              {category}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D90429]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-[#E5E5E7] mt-10 bg-[#F5F5F6]">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
            No pieces in {activeCategory} yet — Drop 05 incoming.
          </p>
          <button
            type="button"
            onClick={() => onCategoryChange("ALL")}
            className="mt-4 bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#D90429] transition-colors"
          >
            View All Drops
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
