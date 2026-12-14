"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { useCurrency } from "@/context/CurrencyContext";

interface TrackedOrder {
  orderReference: string;
  customerName: string;
  deliveryAddress: string;
  city: string;
  state: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    quantity: number;
    lineTotal: number;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    note: string | null;
    createdAt: string;
  }>;
}

export default function TrackOrderPage() {
  const { formatPriceDetailed } = useCurrency();
  const [orderReference, setOrderReference] = useState("");
  const [verification, setVerification] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderReference, verification }),
      });
      const data = (await res.json()) as {
        order?: TrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[820px] px-4 sm:px-8 py-14 focus:outline-none"
      >
        <div className="border-b border-[#E5E5E7] pb-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#D90429]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
              CLIENT CONCIERGE // ORDER STATUS
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase">
            Track Your Order
          </h1>
          <p className="mt-2 text-xs text-[#52525B]">
            Enter your Order Reference (e.g. KNT-2026-A104F2) and the email or phone number used at checkout.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 border border-[#E5E5E7] bg-[#F5F5F6] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                Order Reference *
              </label>
              <input
                type="text"
                required
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder="KNT-2026-XXXXXX"
                className="w-full border border-[#E5E5E7] bg-white px-3.5 py-2.5 font-mono text-xs uppercase focus:border-[#0B0B0C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-1.5">
                Email or Phone *
              </label>
              <input
                type="text"
                required
                value={verification}
                onChange={(e) => setVerification(e.target.value)}
                placeholder="you@example.com or phone"
                className="w-full border border-[#E5E5E7] bg-white px-3.5 py-2.5 text-xs focus:border-[#0B0B0C] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-[#D90429]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#0B0B0C] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#D90429] transition-colors disabled:opacity-50"
          >
            {loading ? "Locating Order..." : "Track Order →"}
          </button>
        </form>

        {order && (
          <div className="mt-10 border border-[#0B0B0C] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#52525B]">
                  Order Reference
                </p>
                <p className="font-mono text-lg font-bold">
                  {order.orderReference}
                </p>
              </div>
              <span className="bg-[#D90429] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white">
                {order.status.replace(/_/g, " ")}
              </span>
            </div>

            <div className="text-xs space-y-1">
              <p className="font-semibold">{order.customerName}</p>
              <p className="text-[#52525B]">
                {order.deliveryAddress}, {order.city}, {order.state}
              </p>
              <p className="font-mono pt-1">
                Payment: {order.paymentStatus} · Total:{" "}
                {formatPriceDetailed(order.totalAmount)}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B] mb-3">
                Status Timeline
              </p>
              <div className="space-y-3 border-l-2 border-[#0B0B0C] pl-4">
                {order.statusHistory.map((h) => (
                  <div key={h.id} className="text-xs">
                    <p className="font-mono font-semibold uppercase">
                      {h.status.replace(/_/g, " ")}
                    </p>
                    {h.note && <p className="text-[#52525B]">{h.note}</p>}
                    <p className="font-mono text-[10px] text-[#52525B]">
                      {new Date(h.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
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
