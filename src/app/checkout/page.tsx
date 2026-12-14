"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";

/**
 * Checkout UI Shell — Crimson Monolith Design System
 * Handoff note for Backend / Payment Agent:
 * Connect Stripe / order creation API in handlePlaceOrder.
 */
export default function CheckoutPage() {
  const { items, subtotal, freeShippingThreshold, clearCart } = useCart();
  const [placed, setPlaced] = useState(false);

  const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 15;
  const total = subtotal + shipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setPlaced(true);
    clearCart();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 bg-[#D90429]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
            CHECKOUT // DISPATCH
          </span>
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
          Order Summary
        </h1>

        {placed ? (
          <div className="mt-10 border border-[#0B0B0C] bg-[#F5F5F6] p-8 max-w-xl">
            <span className="inline-block bg-[#D90429] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white">
              ORDER SHELL CONFIRMED
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold uppercase">
              Thank you for shopping Kanto Wears.
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              This checkout UI is ready for payment & order API integration.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block bg-[#0B0B0C] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#D90429] transition-colors"
            >
              Back to Storefront →
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Shipping Form */}
            <form
              onSubmit={handlePlaceOrder}
              className="lg:col-span-7 space-y-5 border border-[#E5E5E7] p-6 sm:p-8"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0B0B0C]">
                01 / Shipping Destination
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="First Name"
                  className="border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
                <input
                  required
                  placeholder="Last Name"
                  className="border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
              </div>
              <input
                required
                type="email"
                placeholder="Email for Order Tracking"
                className="w-full border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
              />
              <input
                required
                placeholder="Street Address"
                className="w-full border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  required
                  placeholder="City"
                  className="border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
                <input
                  required
                  placeholder="Postal Code"
                  className="border border-[#E5E5E7] px-3.5 py-3 text-sm focus:border-[#0B0B0C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={items.length === 0}
                className="w-full bg-[#0B0B0C] py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#D90429] disabled:opacity-40 transition-colors"
              >
                Complete Order — ${total.toFixed(2)}
              </button>
            </form>

            {/* Bag Summary */}
            <div className="lg:col-span-5 border border-[#E5E5E7] bg-[#F5F5F6] p-6 sm:p-8 h-fit">
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0B0B0C] mb-5">
                02 / In Your Bag ({items.length})
              </h2>
              {items.length === 0 ? (
                <p className="text-sm text-[#52525B]">Your bag is empty.</p>
              ) : (
                <ul className="divide-y divide-[#E5E5E7]">
                  {items.map(({ product, size, quantity }) => (
                    <li
                      key={`${product.id}-${size}`}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{product.name}</p>
                        <p className="font-mono text-[11px] text-[#52525B]">
                          Size {size} × {quantity}
                        </p>
                      </div>
                      <span className="font-mono font-semibold">
                        ${(product.price * quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5 border-t border-[#E5E5E7] pt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Shipping</span>
                  <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between border-t border-[#E5E5E7] pt-3 text-sm font-semibold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
