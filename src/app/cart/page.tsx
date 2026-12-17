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
    defaultDeliveryFee: 24000,
    freeShippingThreshold: 192000,
    currencySymbol: "₦",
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
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE1EA] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 bg-[#9E1B24]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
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
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#525866] hover:text-[#9E1B24]"
            >
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-12 border border-[#DCE1EA] bg-[#F2F4F8] p-12 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#525866]">
              Your shopping bag is currently empty.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex bg-[#181A1F] px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#9E1B24] transition-colors"
            >
              Explore Catalogue →
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 divide-y divide-[#DCE1EA] border-t border-b border-[#DCE1EA]">
              {items.map(({ product, size, quantity }) => (
                <div
                  key={`${product.id}-${size}`}
                  className="flex gap-5 py-6 items-start"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="h-28 w-22 shrink-0 overflow-hidden bg-[#F2F4F8] border border-[#DCE1EA]"
                  >
                    <img
                      src={product.image}
                      alt={`${product.name} — ${product.colorway}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="max-w-md">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                        {product.category} · {product.sku}
                      </p>
                      <Link
                        href={`/product/${product.slug}`}
                        className="mt-0.5 inline-block text-base font-semibold hover:text-[#9E1B24] transition-colors"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866]">
                        Size:{" "}
                        <span className="text-[#181A1F]">
                          {formatSizeWithCode(size)}
                        </span>{" "}
                        · {product.colorway}
                      </p>
                      {product.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[#525866] line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      {product.details?.length > 0 && (
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#525866]">
                          {product.details.slice(0, 2).join(" · ")}
                        </p>
                      )}
                      <div className="mt-2 flex items-center gap-4">
                        <span className="font-mono text-xs text-[#181A1F]">
                          {formatPriceDetailed(product.price)} each
                        </span>
                        <Link
                          href={`/product/${product.slug}`}
                          className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#181A1F] underline underline-offset-4 hover:text-[#9E1B24] transition-colors"
                        >
                          View Product & Select Size →
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="inline-flex items-center border border-[#DCE1EA]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, size, quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="h-9 w-9 font-mono text-sm hover:bg-[#F2F4F8]"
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
                          className="h-9 w-9 font-mono text-sm hover:bg-[#F2F4F8]"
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
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#525866] hover:text-[#9E1B24]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 border border-[#181A1F] bg-[#F2F4F8] p-6 h-fit">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.06em]">
                Order Summary
              </h2>
              <div className="mt-5 space-y-3 border-t border-[#DCE1EA] pt-4 text-xs font-mono uppercase tracking-[0.12em]">
                <div className="flex justify-between">
                  <span className="text-[#525866]">Subtotal</span>
                  <span>{formatPriceDetailed(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866]">Estimated Delivery</span>
                  <span>
                    {deliveryFee === 0
                      ? "COMPLIMENTARY"
                      : formatPriceDetailed(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DCE1EA] pt-3 text-sm font-semibold">
                  <span>Total</span>
                  <span>{formatPriceDetailed(total)}</span>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-[#525866]">
                All prices include applicable taxes. No hidden fees.
              </p>

              <Link
                href="/checkout"
                className="mt-6 block w-full bg-[#181A1F] py-4 text-center font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#9E1B24] transition-colors"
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
