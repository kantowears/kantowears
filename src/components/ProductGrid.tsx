"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Product } from "@/types/store";
import { ProductCard } from "./ProductCard";

type SortOrder = "featured" | "price-asc" | "price-desc";

interface ProductGridProps {
  products: Product[];
  categories: Array<{ id: string; name: string; slug: string }>;
  title?: string;
  eyebrow?: string;
  sectionId?: string;
}

export function ProductGrid({
  products,
  categories,
  title = "Featured Collection",
  eyebrow = "CURATED LINEUP",
  sectionId = "lineup",
}: ProductGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  const categoryTabs = useMemo(
    () => ["ALL", ...categories.map((c) => c.name.toUpperCase())],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === "ALL"
        ? products
        : products.filter((p) => p.category.toUpperCase() === activeCategory);

    if (sortOrder === "price-asc") {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === "price-desc") {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [products, activeCategory, sortOrder]);

  return (
    <section
      id={sectionId}
      className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-16 lg:py-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5E5E7] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              {eyebrow}
            </span>
          </div>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/shop"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[#0B0B0C] hover:text-[#D90429] transition-colors"
          >
            Full Catalogue →
          </Link>
          <select
            aria-label="Sort products"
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

      {/* Category Filter Tabs */}
      <div
        className="mt-6 flex flex-wrap items-center gap-6 sm:gap-8 border-b border-[#E5E5E7]"
        role="tablist"
        aria-label="Product categories"
      >
        {categoryTabs.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category)}
              className={`relative pb-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                active
                  ? "text-[#0B0B0C] font-semibold"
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

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="py-16 text-center border border-[#E5E5E7] mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
            No pieces available in this category yet.
          </p>
        </div>
      )}
    </section>
  );
}
