"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { formatSizeWithCode } from "@/lib/sizes";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { formatPriceDetailed } = useCurrency();
  const [config, setConfig] = useState({
    defaultDeliveryFee: 15,
    freeShippingThreshold: 120,
    currencySymbol: "$",
  });

  useEffect(() => {
    fetch("/api/store/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setConfig(data);
      })
      .catch(() => {});
  }, []);

  const deliveryFee =
    items.length === 0
      ? 0
      : subtotal >= config.freeShippingThreshold
      ? 0
      : config.defaultDeliveryFee;
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E7] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#D90429]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                GUEST SHOPPING BAG
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
              Your Shopping Cart
            </h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B] hover:text-[#D90429]"
            >
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-12 border border-[#E5E5E7] bg-[#F5F5F6] p-12 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
              Your shopping bag is currently empty.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex bg-[#0B0B0C] px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors"
            >
              Explore Catalogue →
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 divide-y divide-[#E5E5E7] border-t border-b border-[#E5E5E7]">
              {items.map(({ product, size, quantity }) => (
                <div
                  key={`${product.id}-${size}`}
                  className="flex gap-5 py-6 items-start"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="h-28 w-22 shrink-0 overflow-hidden bg-[#F5F5F6] border border-[#E5E5E7]"
                  >
                    <img
                      src={product.image}
                      alt={`${product.name} — ${product.colorway}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="max-w-md">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
                        {product.category} · {product.sku}
                      </p>
                      <Link
                        href={`/product/${product.slug}`}
                        className="mt-0.5 inline-block text-base font-semibold hover:text-[#D90429] transition-colors"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]">
                        Size:{" "}
                        <span className="text-[#0B0B0C]">
                          {formatSizeWithCode(size)}
                        </span>{" "}
                        · {product.colorway}
                      </p>
                      {product.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[#52525B] line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      {product.details?.length > 0 && (
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#52525B]">
                          {product.details.slice(0, 2).join(" · ")}
                        </p>
                      )}
                      <div className="mt-2 flex items-center gap-4">
                        <span className="font-mono text-xs text-[#0B0B0C]">
                          {formatPriceDetailed(product.price)} each
                        </span>
                        <Link
                          href={`/product/${product.slug}`}
                          className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0B0B0C] underline underline-offset-4 hover:text-[#D90429] transition-colors"
                        >
                          View Product & Select Size →
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="inline-flex items-center border border-[#E5E5E7]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, size, quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="h-9 w-9 font-mono text-sm hover:bg-[#F5F5F6]"
                        >
                          −
                        </button>
                        <span className="w-9 text-center font-mono text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, size, quantity + 1)
                          }
                          aria-label={`Increase quantity of ${product.name}`}
                          className="h-9 w-9 font-mono text-sm hover:bg-[#F5F5F6]"
                        >
                          +
                        </button>
                      </div>

                      <span className="w-24 text-right font-mono text-sm font-semibold">
                        {formatPriceDetailed(product.price * quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id, size)}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B] hover:text-[#D90429]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 border border-[#0B0B0C] bg-[#F5F5F6] p-6 h-fit">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.06em]">
                Order Summary
              </h2>
              <div className="mt-5 space-y-3 border-t border-[#E5E5E7] pt-4 text-xs font-mono uppercase tracking-[0.12em]">
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Subtotal</span>
                  <span>{formatPriceDetailed(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Estimated Delivery</span>
                  <span>
                    {deliveryFee === 0
                      ? "COMPLIMENTARY"
                      : formatPriceDetailed(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E5E5E7] pt-3 text-sm font-semibold">
                  <span>Total</span>
                  <span>{formatPriceDetailed(total)}</span>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-[#52525B]">
                All prices include applicable taxes. No hidden fees.
              </p>

              <Link
                href="/checkout"
                className="mt-6 block w-full bg-[#0B0B0C] py-4 text-center font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] transition-colors"
              >
                Proceed to Guest Checkout →
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
