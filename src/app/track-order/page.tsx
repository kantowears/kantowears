"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { useCurrency } from "@/context/CurrencyContext";
import { formatOrderStatus } from "@/lib/orders";

interface TrackedOrder {
  orderReference: string;
  customerName: string;
  busParkName: string | null;
  busParkAddress: string | null;
  busParkCity: string;
  busParkState: string;
  busParkContact: string | null;
  busParkInstructions: string | null;
  transportCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  dispatchDate: string | null;
  transportCompany: string | null;
  waybillReference: string | null;
  readyForPickupAt: string | null;
  collectedAt: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    colorway: string;
    quantity: number;
    lineTotal: number;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    note: string | null;
    createdAt: string;
  }>;
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    invoiceDate: string;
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

  const getCollectionStatusLabel = (o: TrackedOrder) => {
    if (o.status === "COLLECTED" || o.collectedAt) {
      return `Collected${o.collectedAt ? ` on ${new Date(o.collectedAt).toLocaleDateString()}` : ""}`;
    }
    if (o.status === "READY_FOR_PICKUP") {
      return "Ready for Collection at Bus Park";
    }
    if (o.status === "DISPATCHED_TO_BUS_PARK") {
      return "In Transit to Bus Park";
    }
    if (o.status === "CANCELLED" || o.status === "REFUNDED") {
      return formatOrderStatus(o.status);
    }
    return "Preparing for Dispatch";
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[820px] px-4 sm:px-8 py-14 focus:outline-none"
      >
        <div className="border-b border-[#DCE1EA] pb-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              CLIENT CONCIERGE // BUS PARK PICKUP TRACKING
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase">
            Track Your Order
          </h1>
          <p className="mt-2 text-xs text-[#525866]">
            Enter your Order Reference (e.g. KNT-2026-A104F2) and the email or phone number used at checkout.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 border border-[#DCE1EA] bg-[#F2F4F8] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                Order Reference *
              </label>
              <input
                type="text"
                required
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder="KNT-2026-XXXXXX"
                className="w-full border border-[#DCE1EA] bg-white px-3.5 py-2.5 font-mono text-xs uppercase focus:border-[#181A1F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                Email or Phone *
              </label>
              <input
                type="text"
                required
                value={verification}
                onChange={(e) => setVerification(e.target.value)}
                placeholder="you@example.com or phone"
                className="w-full border border-[#DCE1EA] bg-white px-3.5 py-2.5 text-xs focus:border-[#181A1F] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-[#9E1B24]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#181A1F] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#9E1B24] transition-colors disabled:opacity-50"
          >
            {loading ? "Locating Order..." : "Track Order →"}
          </button>
        </form>

        {order && (
          <div className="mt-10 border border-[#181A1F] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE1EA] pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Order Reference
                </p>
                <p className="font-mono text-lg font-bold">
                  {order.orderReference}
                </p>
              </div>
              <span className="bg-[#9E1B24] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white">
                {formatOrderStatus(order.status)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Pickup Bus Park
                </p>
                <p className="font-semibold text-sm">
                  {order.busParkName || `${order.busParkCity}, ${order.busParkState}`}
                </p>
                {order.busParkAddress && (
                  <p className="text-[#525866]">{order.busParkAddress}</p>
                )}
                {order.busParkContact && (
                  <p className="font-mono text-[11px] text-[#525866]">
                    Park Contact: {order.busParkContact}
                  </p>
                )}
                {order.busParkInstructions && (
                  <div className="mt-2 border border-[#DCE1EA] bg-[#F2F4F8] p-2.5">
                    <p className="font-mono text-[10px] uppercase text-[#525866]">
                      Pickup Instructions
                    </p>
                    <p className="mt-0.5 text-[#181A1F]">
                      {order.busParkInstructions}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Dispatch &amp; Collection
                </p>
                <p className="font-semibold">
                  Collection Status: {getCollectionStatusLabel(order)}
                </p>
                {order.dispatchDate && (
                  <p className="font-mono text-[11px] text-[#525866]">
                    Dispatch Date: {new Date(order.dispatchDate).toLocaleDateString()}
                  </p>
                )}
                {order.transportCompany && (
                  <p className="text-[#525866]">
                    Transport Company: {order.transportCompany}
                  </p>
                )}
                {order.waybillReference && (
                  <p className="font-mono text-[11px] font-semibold">
                    Waybill / Receipt Ref: {order.waybillReference}
                  </p>
                )}
                <p className="font-mono pt-1">
                  Payment: {order.paymentStatus} · Total:{" "}
                  {formatPriceDetailed(order.totalAmount)}
                </p>
              </div>
            </div>

            {order.invoices && order.invoices.length > 0 && (
              <div className="border-t border-[#DCE1EA] pt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase text-[#525866]">
                  Issued Invoices
                </p>
                <div className="flex flex-wrap gap-2">
                  {order.invoices.map((inv) => (
                    <a
                      key={inv.id}
                      href={`/api/invoices/${inv.id}/pdf?order=${encodeURIComponent(order.orderReference)}`}
                      className="border border-[#181A1F] px-3 py-1.5 font-mono text-[11px] uppercase hover:bg-[#181A1F] hover:text-white"
                    >
                      Download Invoice ({inv.invoiceNumber}) ↓
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866] mb-3">
                Status Timeline
              </p>
              <div className="space-y-3 border-l-2 border-[#181A1F] pl-4">
                {order.statusHistory.map((h) => (
                  <div key={h.id} className="text-xs">
                    <p className="font-mono font-semibold uppercase">
                      {formatOrderStatus(h.status)}
                    </p>
                    {h.note && <p className="text-[#525866]">{h.note}</p>}
                    <p className="font-mono text-[10px] text-[#525866]">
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
