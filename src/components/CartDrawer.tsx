"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { formatSizeWithCode } from "@/lib/sizes";

interface CartDrawerProps {
  /**
   * Hook for partner agent handling checkout / auth flow.
   */
  onCheckout?: () => void;
}

export function CartDrawer({ onCheckout }: CartDrawerProps) {
  const {
    items,
    isOpen,
    subtotal,
    freeShippingThreshold,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { formatPrice, formatPriceDetailed } = useCurrency();

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0B0B0C]/60 backdrop-blur-[2px] transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#0B0B0C] border-l border-[#0B0B0C]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E5E7] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2.5 w-2.5 bg-[#D90429]" />
            <h2 className="font-display text-base font-bold uppercase tracking-[0.12em]">
              Your Bag
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            className="text-xs font-mono uppercase tracking-[0.16em] text-[#52525B] hover:text-[#D90429] transition-colors"
          >
            Close [ESC]
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-[#E5E5E7] bg-[#F5F5F6] px-6 py-3.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#0B0B0C]">
            {remaining === 0
              ? "Unlocked: Complimentary Express Shipping"
              : `Add ${formatPrice(remaining)} more for free express shipping`}
          </p>
          <div className="mt-2 h-1 w-full bg-[#E5E5E7]">
            <div
              className="h-full bg-[#D90429] transition-all duration-500 ease-kanto"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
                Bag is currently empty
              </p>
              <p className="mt-2 text-sm text-[#52525B] max-w-xs">
                Explore Drop 04 outerwear, structured shirting, and archive
                pieces.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 border border-[#0B0B0C] bg-[#0B0B0C] px-6 py-3 text-xs font-mono uppercase tracking-[0.16em] text-white hover:bg-[#D90429] hover:border-[#D90429] transition-colors"
              >
                Explore Lineup
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E5E7]">
              {items.map(({ product, size, quantity }) => (
                <li
                  key={`${product.id}-${size}`}
                  className="flex gap-4 py-5 first:pt-0"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={closeCart}
                    className="h-24 w-20 shrink-0 overflow-hidden bg-[#F5F5F6] border border-[#E5E5E7]"
                  >
                    <img
                      src={product.image}
                      alt={`${product.name} — ${product.colorway}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
                          {product.category} · {product.colorway}
                        </p>
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={closeCart}
                          className="mt-0.5 inline-block text-sm font-semibold text-[#0B0B0C] hover:text-[#D90429] transition-colors"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#52525B]">
                          Size:{" "}
                          <span className="text-[#0B0B0C]">
                            {formatSizeWithCode(size)}
                          </span>{" "}
                          · {product.sku}
                        </p>
                        {product.description && (
                          <p className="mt-1.5 text-xs leading-snug text-[#52525B] line-clamp-2">
                            {product.description}
                          </p>
                        )}
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={closeCart}
                          className="mt-1.5 inline-block font-mono text-[10px] uppercase tracking-[0.14em] text-[#0B0B0C] underline underline-offset-4 hover:text-[#D90429] transition-colors"
                        >
                          Product Info & Size →
                        </Link>
                      </div>
                      <span className="font-mono text-sm font-semibold shrink-0">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E5E5E7]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, size, quantity - 1)
                          }
                          className="h-7 w-7 text-xs font-mono hover:bg-[#F5F5F6]"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="px-3 text-xs font-mono">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, size, quantity + 1)
                          }
                          className="h-7 w-7 text-xs font-mono hover:bg-[#F5F5F6]"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id, size)}
                        className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#52525B] hover:text-[#D90429] transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E5E5E7] bg-white px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
                Subtotal
              </span>
              <span className="font-mono text-base font-semibold">
                {formatPriceDetailed(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#52525B]">
              Delivery fee calculated at checkout. All prices include applicable taxes; no hidden fees.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {onCheckout ? (
                <button
                  type="button"
                  onClick={onCheckout}
                  className="w-full bg-[#0B0B0C] py-3.5 text-xs font-mono uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors ease-kanto"
                >
                  Proceed to Checkout →
                </button>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full bg-[#0B0B0C] py-3.5 text-center text-xs font-mono uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors ease-kanto"
                >
                  Proceed to Checkout →
                </Link>
              )}
              <Link
                href="/cart"
                onClick={closeCart}
                className="w-full border border-[#0B0B0C] py-2.5 text-center text-[11px] font-mono uppercase tracking-[0.16em] text-[#0B0B0C] hover:bg-[#F5F5F6] transition-colors"
              >
                View Full Cart
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="w-full py-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B] hover:text-[#0B0B0C]"
              >
                Clear Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
