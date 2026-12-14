"use client";

import React, { useMemo, useState } from "react";
import type { StoreCategory, StoreProductWithStock } from "@/lib/store-data";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";
import { ProductCard } from "./ProductCard";

interface ShopCatalogClientProps {
  initialProducts: StoreProductWithStock[];
  categories: StoreCategory[];
  initialCategorySlug?: string;
  initialQuery?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

const SIZE_OPTIONS = ["ALL", "S", "M", "L", "XL", "ONE SIZE"];

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategorySlug = "all",
  initialQuery = "",
  pageTitle = "The Full Catalogue",
  pageSubtitle = "Search and filter every published KANTO LUXURY WEARS piece by silhouette, size, price, and availability.",
}: ShopCatalogClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState(
    initialCategorySlug.toLowerCase()
  );
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState("featured");

  const filtered = useMemo(() => {
    let list = [...initialProducts];

    if (categoryFilter !== "all") {
      const targetCat = categories.find(
        (c) => c.slug.toLowerCase() === categoryFilter
      );
      if (targetCat) {
        list = list.filter(
          (p) => p.category.toUpperCase() === targetCat.name.toUpperCase()
        );
      }
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.colorway.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sizeFilter !== "ALL") {
      list = list.filter((p) => (p.variationStock[sizeFilter]?.stock ?? 0) > 0);
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      list = list.filter((p) => p.price <= Number(maxPrice));
    }

    if (inStockOnly) {
      list = list.filter((p) => p.totalStock > 0);
    }

    if (sortOrder === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [
    initialProducts,
    categories,
    categoryFilter,
    query,
    sizeFilter,
    maxPrice,
    inStockOnly,
    sortOrder,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar categories={categories} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        {/* Header */}
        <div className="border-b border-[#E5E5E7] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              KANTO LUXURY WEARS // CATALOGUE
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em]">
            {pageTitle}
          </h1>
          <p className="mt-2 text-sm text-[#52525B] max-w-2xl">
            {pageSubtitle}
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 border border-[#E5E5E7] bg-[#F5F5F6] p-4">
          <div className="lg:col-span-2">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
              Search
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, SKU, colorway..."
              className="w-full border border-[#E5E5E7] bg-white px-3 py-2 text-xs text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full border border-[#E5E5E7] bg-white px-3 py-2 font-mono text-xs uppercase text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
            >
              <option value="all">ALL CATEGORIES</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug.toLowerCase()}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
              Size
            </label>
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="w-full border border-[#E5E5E7] bg-white px-3 py-2 font-mono text-xs uppercase text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
            >
              {SIZE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "ALL SIZES" : s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
              Max Price ($)
            </label>
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="w-full border border-[#E5E5E7] bg-white px-3 py-2 font-mono text-xs text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
              Sort & Stock
            </label>
            <div className="flex items-center gap-2">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full border border-[#E5E5E7] bg-white px-2 py-2 font-mono text-xs uppercase text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Low → High</option>
                <option value="price-desc">High → Low</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E5E7]">
            <label className="inline-flex items-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-[0.12em]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#D90429]"
              />
              <span>In Stock Only</span>
            </label>

            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]">
                Showing {filtered.length} of {initialProducts.length} pieces
              </span>
              {(query ||
                categoryFilter !== "all" ||
                sizeFilter !== "ALL" ||
                maxPrice ||
                inStockOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("all");
                    setSizeFilter("ALL");
                    setMaxPrice("");
                    setInStockOnly(false);
                  }}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D90429] hover:underline"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 border border-[#E5E5E7] py-20 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
              No garments match your current filters.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
