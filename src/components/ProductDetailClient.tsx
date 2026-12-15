"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SizeOption } from "@/types/store";
import type { StoreProductWithStock } from "@/lib/store-data";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { formatSizeWithCode, getSizeLabel } from "@/lib/sizes";
import { CUBAN_WEAR_STYLING_TIPS } from "@/data/cuban-wear-guide";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: StoreProductWithStock;
  related: StoreProductWithStock[];
  categories: Array<{ id: string; name: string; slug: string }>;
}

export function ProductDetailClient({
  product,
  related,
  categories,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();

  const [selectedSize, setSelectedSize] = useState<SizeOption | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(
    product.images[0] || product.image
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isProductSoldOut = product.totalStock <= 0;
  const isCubanProduct =
    product.category.toUpperCase().includes("CUBAN") ||
    product.name.toLowerCase().includes("cuban");
  const selectedStock = selectedSize
    ? (product.variationStock[selectedSize]?.stock ?? 0)
    : 0;
  const isSelectedOutOfStock = selectedSize ? selectedStock <= 0 : false;

  const handleAdd = () => {
    if (isProductSoldOut) return;
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    if (isSelectedOutOfStock) return;
    for (let i = 0; i < Math.min(quantity, selectedStock); i++) {
      addItem(product, selectedSize, i === 0);
    }
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar categories={categories} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-10 lg:py-16 focus:outline-none"
      >
        {/* Breadcrumb */}
        <nav
          className="mb-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#525866]"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-[#9E1B24]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/category/${product.category.toLowerCase()}`}
            className="hover:text-[#9E1B24]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#181A1F]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Left: Studio Multi-Image Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2F4F8] border border-[#DCE1EA]">
              <img
                src={activeImage}
                alt={`${product.name} — ${product.colorway}`}
                className="h-full w-full object-cover object-top"
              />
              {product.badge && (
                <span className="absolute left-4 top-4 bg-[#9E1B24] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                  {product.badge}
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-[3/4] overflow-hidden border bg-[#F2F4F8] transition-colors ${
                      activeImage === imgUrl
                        ? "border-[#9E1B24]"
                        : "border-[#DCE1EA] hover:border-[#181A1F]"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase & Spec Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#525866]">
                <span>{product.sku}</span>
                <span>{product.category}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-[#181A1F]">
                {product.name}
              </h1>

              <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#525866]">
                {product.colorway}
              </p>

              <div className="mt-6 flex items-baseline gap-3 border-y border-[#DCE1EA] py-5">
                <span className="font-mono text-2xl font-semibold text-[#181A1F]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-mono text-base text-[#525866] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]">
                  {product.totalStock > 0
                    ? `${product.totalStock} Total Units`
                    : "Sold Out"}
                </span>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-[#525866]">
                {product.description}
              </p>

              {/* Size Selector */}
              <div
                className={`mt-8 ${
                  sizeError ? "border border-[#9E1B24] p-3 -mx-3 bg-[#9E1B24]/[0.03]" : ""
                }`}
              >
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em]">
                  <span>Select Size *</span>
                  <span
                    className={
                      sizeError || isSelectedOutOfStock
                        ? "text-[#9E1B24]"
                        : "text-[#525866]"
                    }
                  >
                    {!selectedSize
                      ? "Choose a size"
                      : isSelectedOutOfStock
                      ? `${formatSizeWithCode(selectedSize)} — Out of Stock`
                      : `${selectedStock} Available in ${formatSizeWithCode(selectedSize)}`}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    const stock = product.variationStock[size]?.stock ?? 0;
                    const disabled = stock <= 0;
                    const fullLabel = getSizeLabel(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                          setQuantity(1);
                        }}
                        aria-pressed={active}
                        className={`flex flex-col items-center justify-center py-2.5 px-2 border font-mono transition-colors ${
                          disabled
                            ? "border-[#DCE1EA] bg-[#F2F4F8] text-[#525866] line-through cursor-not-allowed"
                            : active
                            ? "border-[#181A1F] bg-[#181A1F] text-white"
                            : "border-[#DCE1EA] bg-white text-[#181A1F] hover:border-[#181A1F]"
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                          {size}
                        </span>
                        {fullLabel !== size && (
                          <span
                            className={`mt-0.5 text-[10px] uppercase tracking-[0.1em] ${
                              active ? "text-white/80" : "text-[#525866]"
                            }`}
                          >
                            {fullLabel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {sizeError && (
                  <p
                    role="alert"
                    className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9E1B24]"
                  >
                    Please select a size (Small, Medium, Large, or Extra Large)
                    before adding to bag.
                  </p>
                )}
              </div>

              {/* Quantity Selector */}
              {!isProductSoldOut && selectedSize && !isSelectedOutOfStock && (
                <div className="mt-6 flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.14em]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-[#DCE1EA]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-10 w-10 font-mono text-sm hover:bg-[#F2F4F8]"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono text-xs font-semibold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(selectedStock, q + 1))
                      }
                      className="h-10 w-10 font-mono text-sm hover:bg-[#F2F4F8]"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Add to Bag CTA */}
              <button
                type="button"
                disabled={isProductSoldOut || isSelectedOutOfStock}
                onClick={handleAdd}
                className={`mt-6 w-full py-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors ease-kanto ${
                  isProductSoldOut || isSelectedOutOfStock
                    ? "bg-[#525866] cursor-not-allowed"
                    : "bg-[#181A1F] hover:bg-[#9E1B24]"
                }`}
              >
                {isProductSoldOut || isSelectedOutOfStock
                  ? "Out of Stock"
                  : !selectedSize
                  ? `Select a Size — ${formatPrice(product.price)}`
                  : addedFeedback
                  ? `Added (${formatSizeWithCode(selectedSize)}) to Bag`
                  : `Add to Bag — ${formatPrice(product.price * quantity)}`}
              </button>

              {/* Construction Details */}
              {product.details.length > 0 && (
                <div className="mt-8 border-t border-[#DCE1EA] pt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#181A1F]">
                    Construction & Specs
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-[#525866]">
                    {product.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9E1B24]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Cuban Wear Fit & Styling Panel */}
              {isCubanProduct && (
                <div className="mt-8 border border-[#DCE1EA] bg-[#F2F4F8] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#181A1F]">
                      Cuban Wear Fit & Styling
                    </p>
                    <Link
                      href="/category/cuban-wear"
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] hover:underline"
                    >
                      Full Guide →
                    </Link>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#525866]">
                    Cut with an open notched camp collar and straight hem for
                    breathable warm-weather drape.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-[#525866]">
                    {CUBAN_WEAR_STYLING_TIPS.map((tip) => (
                      <li key={tip.label}>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#181A1F]">
                          {tip.label}:
                        </span>{" "}
                        {tip.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#DCE1EA] pt-14">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#9E1B24]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
                COMPLETE THE SILHOUETTE
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.02em]">
              More from Kanto
            </h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
