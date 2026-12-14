"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface VerifiedOrder {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    quantity: number;
    lineTotal: number;
  }>;
}

function OrderConfirmationInner() {
  const params = useSearchParams();
  const orderRef = params.get("order") || "";
  const { clearCart } = useCart();

  const [order, setOrder] = useState<VerifiedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderRef) {
      setError("No order reference supplied.");
      setLoading(false);
      return;
    }

    fetch(`/api/payments/verify?order=${encodeURIComponent(orderRef)}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          order?: VerifiedOrder;
          error?: string;
        };
        if (!res.ok || !data.order) {
          throw new Error(data.error || "Unable to verify order.");
        }
        setOrder(data.order);
        if (data.order.paymentStatus === "PAID") {
          clearCart();
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderRef, clearCart]);

  return (
    <main className="flex-1 mx-auto w-full max-w-[960px] px-4 sm:px-8 py-14">
      {loading ? (
        <div className="border border-[#E5E5E7] p-12 text-center font-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
          Verifying payment with Bachs.io...
        </div>
      ) : error || !order ? (
        <div className="border border-[#D90429] p-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#D90429]">
            {error || "Order not found."}
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex bg-[#0B0B0C] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white"
          >
            Return to Shop
          </Link>
        </div>
      ) : (
        <div className="border border-[#0B0B0C] bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#D90429]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B]">
                  ORDER CONFIRMATION
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold uppercase">
                {order.paymentStatus === "PAID"
                  ? "Thank You for Your Order"
                  : "Payment Pending Verification"}
              </h1>
            </div>
            <div className="text-right font-mono">
              <p className="text-[11px] uppercase text-[#52525B]">Reference</p>
              <p className="text-base font-bold">{order.orderReference}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#E5E5E7] pb-6 text-xs">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
                Customer & Delivery
              </p>
              <p className="mt-2 font-semibold">{order.customerName}</p>
              <p className="text-[#52525B]">{order.customerEmail}</p>
              <p className="text-[#52525B]">{order.customerPhone}</p>
              <p className="mt-2 text-[#0B0B0C]">
                {order.deliveryAddress}, {order.city}, {order.state}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B]">
                Status
              </p>
              <p className="mt-2 font-mono font-semibold">
                Payment:{" "}
                <span
                  className={
                    order.paymentStatus === "PAID"
                      ? "text-[#0B0B0C]"
                      : "text-[#D90429]"
                  }
                >
                  {order.paymentStatus}
                </span>
              </p>
              <p className="mt-1 font-mono text-[#52525B]">
                Order Status: {order.status}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#52525B] mb-3">
              Items Ordered
            </p>
            <ul className="divide-y divide-[#E5E5E7] border-y border-[#E5E5E7]">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between py-3 text-xs"
                >
                  <span>
                    {item.productName}{" "}
                    <span className="font-mono text-[#52525B]">
                      ({item.size} × {item.quantity})
                    </span>
                  </span>
                  <span className="font-mono font-semibold">
                    ${item.lineTotal.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Delivery</span>
                <span>
                  {order.deliveryFee === 0
                    ? "FREE"
                    : `$${order.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#E5E5E7]">
                <span>Total</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/track-order"
              className="bg-[#0B0B0C] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#D90429]"
            >
              Track Order Status
            </Link>
            <Link
              href="/shop"
              className="border border-[#0B0B0C] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] hover:bg-[#F5F5F6]"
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
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />
      <Suspense fallback={<div className="flex-1" />}>
        <OrderConfirmationInner />
      </Suspense>
      <Footer />
    </div>
  );
}
