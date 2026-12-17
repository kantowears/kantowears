"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import type { StoreCategory, StoreProductWithStock } from "@/lib/store-data";
import { formatSizeWithCode } from "@/lib/sizes";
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
  afterGridContent?: React.ReactNode;
}

const BASE_SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL", "ONE SIZE"];

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategorySlug = "all",
  initialQuery = "",
  pageTitle = "The Full Catalogue",
  pageSubtitle = "Search and filter every published KANTO LUXURY WEARS piece by silhouette, size, price, and availability.",
  afterGridContent,
}: ShopCatalogClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState(
    initialCategorySlug.toLowerCase()
  );
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState("featured");

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState(
    initialCategorySlug.toLowerCase()
  );
  const [draftSize, setDraftSize] = useState("ALL");
  const [draftMaxPrice, setDraftMaxPrice] = useState<string>("");
  const [draftInStockOnly, setDraftInStockOnly] = useState(false);
  const [draftSortOrder, setDraftSortOrder] = useState("featured");

  const sizeOptions = useMemo(() => {
    const extra = new Set<string>();
    for (const p of initialProducts) {
      for (const s of p.sizes) {
        if (!BASE_SIZE_OPTIONS.includes(s)) extra.add(s);
      }
    }
    return ["ALL", ...BASE_SIZE_OPTIONS, ...Array.from(extra).sort()];
  }, [initialProducts]);

  const activeFilterCount =
    (categoryFilter !== "all" &&
    categoryFilter !== initialCategorySlug.toLowerCase()
      ? 1
      : categoryFilter !== "all" && initialCategorySlug === "all"
      ? 1
      : 0) +
    (sizeFilter !== "ALL" ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (sortOrder !== "featured" ? 1 : 0);

  const handleToggleFilters = () => {
    if (!isFiltersOpen) {
      setDraftCategory(categoryFilter);
      setDraftSize(sizeFilter);
      setDraftMaxPrice(maxPrice);
      setDraftInStockOnly(inStockOnly);
      setDraftSortOrder(sortOrder);
    }
    setIsFiltersOpen((prev) => !prev);
  };

  const handleApplyFilters = () => {
    setCategoryFilter(draftCategory);
    setSizeFilter(draftSize);
    setMaxPrice(draftMaxPrice);
    setInStockOnly(draftInStockOnly);
    setSortOrder(draftSortOrder);
    setIsFiltersOpen(false);
  };

  const handleResetFilters = () => {
    const defaultCat = initialCategorySlug.toLowerCase();
    setQuery("");
    setCategoryFilter(defaultCat);
    setSizeFilter("ALL");
    setMaxPrice("");
    setInStockOnly(false);
    setSortOrder("featured");
    setDraftCategory(defaultCat);
    setDraftSize("ALL");
    setDraftMaxPrice("");
    setDraftInStockOnly(false);
    setDraftSortOrder("featured");
  };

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
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar categories={categories} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        {/* Header */}
        <div className="border-b border-[#DCE1EA] pb-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              KANTO LUXURY WEARS // CATALOGUE
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em]">
            {pageTitle}
          </h1>
          <p className="mt-2 text-sm text-[#525866] max-w-2xl">
            {pageSubtitle}
          </p>
        </div>

        {/* Compact Search + Accordion Filter Bar */}
        <div className="mt-6 border border-[#DCE1EA] bg-[#F2F4F8]">
          <div className="flex items-center gap-2 p-2.5 sm:p-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525866]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, SKU, colorway..."
                aria-label="Search catalogue"
                className="w-full border border-[#DCE1EA] bg-white pl-9 pr-3 py-2 text-xs text-[#181A1F] placeholder:text-[#525866] focus:border-[#181A1F] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleToggleFilters}
              aria-expanded={isFiltersOpen}
              aria-controls="catalog-filter-accordion"
              className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors shrink-0 ${
                isFiltersOpen || activeFilterCount > 0
                  ? "border-[#181A1F] bg-[#181A1F] text-white"
                  : "border-[#DCE1EA] bg-white text-[#181A1F] hover:border-[#181A1F]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center bg-[#9E1B24] px-1 text-[10px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  isFiltersOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Accordion Drawer */}
          {isFiltersOpen && (
            <div
              id="catalog-filter-accordion"
              className="border-t border-[#DCE1EA] bg-white p-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
                    Category
                  </label>
                  <select
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value)}
                    className="w-full border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase text-[#181A1F] focus:border-[#181A1F] focus:outline-none"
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
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
                    Size
                  </label>
                  <select
                    value={draftSize}
                    onChange={(e) => setDraftSize(e.target.value)}
                    className="w-full border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase text-[#181A1F] focus:border-[#181A1F] focus:outline-none"
                  >
                    {sizeOptions.map((s) => (
                      <option key={s} value={s}>
                        {s === "ALL" ? "ALL SIZES" : formatSizeWithCode(s)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
                    Max Price ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftMaxPrice}
                    onChange={(e) => setDraftMaxPrice(e.target.value)}
                    placeholder="Any"
                    className="w-full border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs text-[#181A1F] focus:border-[#181A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1">
                    Sort By
                  </label>
                  <select
                    value={draftSortOrder}
                    onChange={(e) => setDraftSortOrder(e.target.value)}
                    className="w-full border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase text-[#181A1F] focus:border-[#181A1F] focus:outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE1EA] pt-3">
                <label className="inline-flex items-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-[0.12em]">
                  <input
                    type="checkbox"
                    checked={draftInStockOnly}
                    onChange={(e) => setDraftInStockOnly(e.target.checked)}
                    className="accent-[#9E1B24]"
                  />
                  <span>In Stock Only</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="border border-[#DCE1EA] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866] hover:border-[#181A1F] hover:text-[#181A1F] transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyFilters}
                    className="bg-[#181A1F] px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Slim Status Strip */}
          <div className="flex items-center justify-between border-t border-[#DCE1EA] px-3 py-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]">
              Showing {filtered.length} of {initialProducts.length} pieces
            </span>
            {(query || activeFilterCount > 0) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 border border-[#DCE1EA] py-20 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#525866]">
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

        {afterGridContent}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
