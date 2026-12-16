"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Product, SizeOption } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const totalStock =
    product.totalStock ??
    (product.variationStock
      ? Object.values(product.variationStock).reduce((s, v) => s + v.stock, 0)
      : 10);
  const isOutOfStock = totalStock <= 0;

  const getDefaultSize = (): SizeOption => {
    const firstInStock = product.sizes.find(
      (s) => (product.variationStock?.[s]?.stock ?? 10) > 0
    );
    return firstInStock ?? product.sizes[0] ?? "M";
  };

  const handleAddToBag = (size?: SizeOption) => {
    if (isOutOfStock) return;
    const chosenSize = size ?? getDefaultSize();
    const sizeStock = product.variationStock?.[chosenSize]?.stock ?? 10;
    if (sizeStock <= 0) return;

    addItem(product, chosenSize, true);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article className="group flex flex-col">
      {/* Clean Studio Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F3F4F6] rounded-sm">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className={`h-full w-full object-cover object-top transition-transform duration-500 ease-kanto group-hover:scale-[1.03] ${
              isOutOfStock ? "opacity-55 grayscale" : ""
            }`}
          />
        </Link>

        {isOutOfStock && (
          <span className="absolute left-2.5 top-2.5 bg-[#111111] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
            Sold Out
          </span>
        )}

        {/* Subtle Hover Quick-Size Bar */}
        {!isOutOfStock && product.sizes.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 ease-kanto bg-white/95 backdrop-blur-sm border-t border-[#E5E7EB] px-2.5 py-2">
            <div className="flex items-center justify-center gap-1">
              {product.sizes.map((size) => {
                const sizeStock = product.variationStock?.[size]?.stock ?? 10;
                const disabled = sizeStock <= 0;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleAddToBag(size)}
                    title={disabled ? `${size} Out of Stock` : `Add size ${size}`}
                    className={`h-6 min-w-6 px-1.5 rounded text-[10px] font-semibold transition-colors ${
                      disabled
                        ? "bg-[#F3F4F6] text-[#9CA3AF] line-through cursor-not-allowed"
                        : "bg-white border border-[#E5E7EB] text-[#111111] hover:border-[#C41212] hover:bg-[#C41212] hover:text-white"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product Title & Price */}
      <div className="mt-2.5 flex flex-col flex-1">
        <Link
          href={`/product/${product.slug}`}
          className="text-[13px] font-medium text-[#111111] hover:text-[#C41212] transition-colors line-clamp-2 leading-snug min-h-[2.25rem]"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-bold text-[#111111]">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-[#6B7280] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Full-Width Black Add to Bag Button */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => handleAddToBag()}
          className="mt-2.5 w-full rounded-md bg-[#111111] hover:bg-[#C41212] disabled:bg-[#9CA3AF] disabled:cursor-not-allowed py-2 px-3 text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isOutOfStock
              ? "Out of Stock"
              : addedFeedback
              ? "Added ✓"
              : "Add to Bag"}
          </span>
        </button>
      </div>
    </article>
  );
}
