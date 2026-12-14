"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";

interface StoreConfigPayload {
  currencySymbol: string;
  defaultDeliveryFee: number;
  freeShippingThreshold: number;
  deliveryRules: Array<{ state: string; fee: number }>;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [stateValue, setStateValue] = useState("Lagos");
  const [city, setCity] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [config, setConfig] = useState<StoreConfigPayload>({
    currencySymbol: "$",
    defaultDeliveryFee: 15,
    freeShippingThreshold: 120,
    deliveryRules: [],
  });

  useEffect(() => {
    fetch("/api/store/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setConfig(data);
      })
      .catch(() => {});
  }, []);

  const deliveryFee = useMemo(() => {
    if (items.length === 0) return 0;
    if (
      config.freeShippingThreshold > 0 &&
      subtotal >= config.freeShippingThreshold
    ) {
      return 0;
    }
    const matched = config.deliveryRules?.find(
      (r) => r.state.trim().toLowerCase() === stateValue.trim().toLowerCase()
    );
    return matched ? matched.fee : config.defaultDeliveryFee;
  }, [items.length, subtotal, stateValue, config]);

  const totalAmount = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!acceptedPolicies) {
      setError(
        "Please confirm that you accept our Terms of Service, Privacy Policy, and Refund Policy."
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          state: stateValue,
          city,
          deliveryNotes,
          items: items.map((i) => ({
            productId: i.product.id,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        confirmationUrl?: string;
      };

      if (!res.ok || !data.confirmationUrl) {
        setError(data.error || "Unable to place order. Please try again.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(data.confirmationUrl);
    } catch {
      setError("Network error while placing order.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <div className="border-b border-[#E5E5E7] pb-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              GUEST CHECKOUT // KANTO LUXURY WEARS
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
            Checkout
          </h1>
          <p className="mt-1 text-xs text-[#52525B]">
            No account registration required. We only collect details needed to confirm and deliver your order.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 border border-[#E5E5E7] bg-[#F5F5F6] p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
              Your shopping bag is empty.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex bg-[#0B0B0C] px-7 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#D90429]"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            {/* Left: Delivery & Contact Form */}
            <div className="lg:col-span-7 space-y-6">
              {error && (
                <div className="border border-[#D90429] bg-[#D90429]/5 p-4 font-mono text-xs text-[#D90429]">
                  {error}
                </div>
              )}

              <div className="border border-[#E5E5E7] p-6 space-y-5">
                <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.04em]">
                  1. Contact & Delivery Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Adaeze Okafor"
                      className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                    Delivery Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street address, apartment, suite"
                    className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={stateValue}
                      onChange={(e) => setStateValue(e.target.value)}
                      placeholder="Lagos"
                      className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                      City / Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ikoyi / Victoria Island"
                      className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                    Additional Delivery Instructions (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Gate code, preferred delivery window, etc."
                    className="w-full border border-[#E5E5E7] px-3.5 py-2.5 text-sm focus:border-[#0B0B0C] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Order Review & Submit */}
            <aside className="lg:col-span-5 border border-[#0B0B0C] bg-[#F5F5F6] p-6 h-fit">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.04em]">
                2. Order Review
              </h2>

              <ul className="mt-5 divide-y divide-[#E5E5E7] border-t border-b border-[#E5E5E7]">
                {items.map(({ product, size, quantity }) => (
                  <li
                    key={`${product.id}-${size}`}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-11 object-cover object-top border border-[#E5E5E7]"
                      />
                      <div>
                        <p className="text-xs font-semibold">{product.name}</p>
                        <p className="font-mono text-[10px] uppercase text-[#52525B]">
                          Size {size} · Qty {quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold">
                      {config.currencySymbol}
                      {(product.price * quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2.5 font-mono text-xs uppercase tracking-[0.12em]">
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Subtotal</span>
                  <span>
                    {config.currencySymbol}
                    {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Delivery Fee ({stateValue || "Standard"})</span>
                  <span>
                    {deliveryFee === 0
                      ? "COMPLIMENTARY"
                      : `${config.currencySymbol}${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#0B0B0C] pt-3 text-sm font-bold">
                  <span>Total</span>
                  <span>
                    {config.currencySymbol}
                    {totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#52525B]">
                All prices include applicable taxes. No hidden checkout fees.
              </p>

              <label className="mt-5 flex items-start gap-2.5 text-xs text-[#27272A] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={acceptedPolicies}
                  onChange={(e) => setAcceptedPolicies(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#D90429]"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms-of-service"
                    className="underline text-[#0B0B0C] hover:text-[#D90429]"
                  >
                    Terms of Service
                  </Link>
                  ,{" "}
                  <Link
                    href="/privacy-policy"
                    className="underline text-[#0B0B0C] hover:text-[#D90429]"
                  >
                    Privacy Policy
                  </Link>
                  , and{" "}
                  <Link
                    href="/refund-policy"
                    className="underline text-[#0B0B0C] hover:text-[#D90429]"
                  >
                    Refund Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full bg-[#D90429] py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#0B0B0C] transition-colors disabled:opacity-60"
              >
                {submitting
                  ? "Placing Order..."
                  : `Place Order — ${config.currencySymbol}${totalAmount.toFixed(2)} →`}
              </button>

              <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#52525B]">
                Instant inventory reservation · Order tracking included
              </p>
            </aside>
          </form>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
