"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product, SizeOption } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const [addedSize, setAddedSize] = useState<SizeOption | null>(null);

  const totalStock =
    product.totalStock ??
    (product.variationStock
      ? Object.values(product.variationStock).reduce((s, v) => s + v.stock, 0)
      : 10);
  const isOutOfStock = totalStock <= 0;

  const handleQuickAdd = (size: SizeOption) => {
    const sizeStock = product.variationStock?.[size]?.stock ?? 10;
    if (sizeStock <= 0) return;
    addItem(product, size, true);
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1200);
  };

  const badgeText = isOutOfStock ? "SOLD OUT" : product.badge;
  const badgeClass = isOutOfStock
    ? "bg-[#52525B] text-white"
    : badgeText === "NEW DROP" || badgeText === "LIMITED"
    ? "bg-[#D90429] text-white"
    : "bg-[#0B0B0C] text-white";

  return (
    <article className="group flex flex-col">
      {/* Studio Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F6] border border-[#E5E5E7] group-hover:border-[#0B0B0C] transition-colors duration-300 ease-kanto">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={`${product.name} — ${product.colorway}`}
            className={`h-full w-full object-cover object-top transition-transform duration-500 ease-kanto group-hover:scale-[1.03] ${
              isOutOfStock ? "opacity-60 grayscale" : ""
            }`}
          />
        </Link>

        {/* Top-Left Micro Badge */}
        {badgeText && (
          <span
            className={`absolute left-3 top-3 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] ${badgeClass}`}
          >
            {badgeText}
          </span>
        )}

        {/* Top-Right SKU */}
        <span className="absolute right-3 top-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] bg-white/85 px-2 py-0.5">
          {product.sku}
        </span>

        {/* Hover & Keyboard-Focus Quick-Size Bar */}
        {!isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 ease-kanto bg-white/95 backdrop-blur-sm border-t border-[#0B0B0C] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
                {addedSize ? `Added ${addedSize}` : "Quick Add"}
              </span>
              <div className="flex items-center gap-1">
                {product.sizes.map((size) => {
                  const sizeStock = product.variationStock?.[size]?.stock ?? 10;
                  const disabled = sizeStock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleQuickAdd(size)}
                      title={disabled ? `${size} Out of Stock` : `Add ${size}`}
                      className={`h-7 min-w-7 px-1.5 border font-mono text-[11px] font-medium transition-colors ${
                        disabled
                          ? "border-[#E5E5E7] bg-[#F5F5F6] text-[#52525B] line-through cursor-not-allowed"
                          : "border-[#E5E5E7] bg-white text-[#0B0B0C] hover:border-[#D90429] hover:bg-[#D90429] hover:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Meta */}
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="text-sm font-semibold text-[#0B0B0C] hover:text-[#D90429] transition-colors"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#52525B]">
            {product.colorway} ·{" "}
            <span className={isOutOfStock ? "text-[#D90429]" : ""}>
              {isOutOfStock ? "Out of Stock" : `${totalStock} in Stock`}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {product.originalPrice && (
            <span className="font-mono text-xs text-[#52525B] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
          <span className="font-mono text-sm font-semibold text-[#0B0B0C]">
            {formatPrice(product.price)}
          </span>
        </div>
      </div>
    </article>
  );
}
