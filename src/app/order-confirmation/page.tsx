"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCurrency } from "@/context/CurrencyContext";
import { formatOrderStatus } from "@/lib/orders";

interface ConfirmedOrder {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  busParkName: string | null;
  busParkAddress: string | null;
  busParkInstructions: string | null;
  transportCharge: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    colorway: string;
    quantity: number;
    lineTotal: number;
  }>;
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    invoiceDate: string;
  }>;
}

function OrderConfirmationInner() {
  const params = useSearchParams();
  const orderRef = params.get("order") || "";
  const { formatPriceDetailed } = useCurrency();

  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderRef) {
      setError("No order reference supplied.");
      setLoading(false);
      return;
    }

    fetch(`/api/checkout?order=${encodeURIComponent(orderRef)}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          order?: ConfirmedOrder;
          error?: string;
        };
        if (!res.ok || !data.order) {
          throw new Error(data.error || "Unable to load order.");
        }
        setOrder(data.order);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderRef]);

  return (
    <main className="flex-1 mx-auto w-full max-w-[960px] px-4 sm:px-8 py-14">
      {loading ? (
        <div className="border border-[#DCE1EA] p-12 text-center font-mono text-xs uppercase tracking-[0.16em] text-[#525866]">
          Loading order confirmation...
        </div>
      ) : error || !order ? (
        <div className="border border-[#9E1B24] p-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9E1B24]">
            {error || "Order not found."}
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex bg-[#181A1F] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white"
          >
            Return to Shop
          </Link>
        </div>
      ) : (
        <div className="border border-[#181A1F] bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE1EA] pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#9E1B24]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
                  ORDER CONFIRMATION
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold uppercase">
                Thank You for Your Order
              </h1>
            </div>
            <div className="text-right font-mono">
              <p className="text-[11px] uppercase text-[#525866]">Reference</p>
              <p className="text-base font-bold">{order.orderReference}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#DCE1EA] pb-6 text-xs">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Customer &amp; Pickup Bus Park
              </p>
              <p className="mt-2 font-semibold">{order.customerName}</p>
              <p className="text-[#525866]">{order.customerEmail}</p>
              <p className="text-[#525866]">{order.customerPhone}</p>
              {order.busParkName && (
                <div className="mt-3 border border-[#DCE1EA] bg-[#F2F4F8] p-3">
                  <p className="font-semibold">{order.busParkName}</p>
                  {order.busParkAddress && (
                    <p className="text-[#525866]">{order.busParkAddress}</p>
                  )}
                  {order.busParkInstructions && (
                    <p className="font-mono text-[10px] text-[#71717A] mt-1">
                      {order.busParkInstructions}
                    </p>
                  )}
                </div>
              )}
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                Status
              </p>
              <p className="mt-2 font-mono font-semibold">
                Order Status: {formatOrderStatus(order.status)}
              </p>
              <p className="mt-1 font-mono text-[#525866]">
                Payment: {order.paymentStatus}
              </p>

              {order.invoices && order.invoices.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866]">
                    Issued Invoices
                  </p>
                  {order.invoices.map((inv) => (
                    <a
                      key={inv.id}
                      href={`/api/invoices/${inv.id}/pdf?order=${encodeURIComponent(order.orderReference)}`}
                      className="inline-block border border-[#181A1F] px-3 py-1.5 font-mono text-[11px] uppercase hover:bg-[#181A1F] hover:text-white"
                    >
                      Download Invoice ({inv.invoiceNumber}) ↓
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525866] mb-3">
              Items Ordered
            </p>
            <ul className="divide-y divide-[#DCE1EA] border-y border-[#DCE1EA]">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between py-3 text-xs"
                >
                  <span>
                    {item.productName}{" "}
                    <span className="font-mono text-[#525866]">
                      ({item.size} / {item.colorway} × {item.quantity})
                    </span>
                  </span>
                  <span className="font-mono font-semibold">
                    {formatPriceDetailed(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-[#525866]">
                <span>Subtotal</span>
                <span>{formatPriceDetailed(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#525866]">
                <span>Transport Charge</span>
                <span>
                  {(order.transportCharge || order.deliveryFee) === 0
                    ? "FREE"
                    : formatPriceDetailed(order.transportCharge || order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#DCE1EA]">
                <span>Total</span>
                <span>{formatPriceDetailed(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/track-order"
              className="bg-[#181A1F] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#9E1B24]"
            >
              Track Order Status
            </Link>
            <Link
              href="/shop"
              className="border border-[#181A1F] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] hover:bg-[#F2F4F8]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />
      <Suspense fallback={<div className="flex-1" />}>
        <OrderConfirmationInner />
      </Suspense>
      <Footer />
    </div>
  );
}
