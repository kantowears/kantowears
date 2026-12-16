"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Navigation } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";

interface CheckoutBusPark {
  id: string;
  name: string;
  state: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  contactInfo: string | null;
  pickupInstructions: string;
  transportCharge: number;
  distanceKm: number | null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { formatPriceDetailed } = useCurrency();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [busParks, setBusParks] = useState<CheckoutBusPark[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [citiesByState, setCitiesByState] = useState<Record<string, string[]>>({});
  const [loadingParks, setLoadingParks] = useState(true);

  const [locationStatus, setLocationStatus] = useState<
    "idle" | "requesting" | "granted" | "denied"
  >("idle");
  const [manualMode, setManualMode] = useState(false);
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedBusParkId, setSelectedBusParkId] = useState("");
  const [busParkConfirmed, setBusParkConfirmed] = useState(false);
  const [gateway, setGateway] = useState<"PAYSTACK" | "FLUTTERWAVE">("PAYSTACK");
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBusParks = useCallback(
    async (coords?: { latitude: number; longitude: number } | null) => {
      setLoadingParks(true);
      try {
        const params = new URLSearchParams();
        if (coords) {
          params.set("lat", String(coords.latitude));
          params.set("lng", String(coords.longitude));
        }
        const query = params.toString();
        const res = await fetch(`/api/bus-parks${query ? `?${query}` : ""}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          busParks?: CheckoutBusPark[];
          states?: string[];
          citiesByState?: Record<string, string[]>;
        };
        const parks = data.busParks ?? [];
        setBusParks(parks);
        setStates(data.states ?? []);
        setCitiesByState(data.citiesByState ?? {});
        if (parks.length > 0 && !selectedBusParkId) {
          setSelectedBusParkId(parks[0].id);
        }
      } finally {
        setLoadingParks(false);
      }
    },
    [selectedBusParkId]
  );

  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setLocationStatus("denied");
      setManualMode(true);
      fetchBusParks(null);
      return;
    }

    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationStatus("granted");
        setManualMode(false);
        fetchBusParks({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setLocationStatus("denied");
        setManualMode(true);
        fetchBusParks(null);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [fetchBusParks]);

  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availableCities = useMemo(() => {
    if (!selectedState) return [];
    return citiesByState[selectedState] || [];
  }, [citiesByState, selectedState]);

  const displayedParks = useMemo(() => {
    if (!manualMode && locationStatus === "granted") {
      return busParks;
    }
    return busParks.filter((park) => {
      if (selectedState && park.state !== selectedState) return false;
      if (selectedCity && park.city !== selectedCity) return false;
      return true;
    });
  }, [busParks, manualMode, locationStatus, selectedState, selectedCity]);

  const selectedBusPark = useMemo(
    () => busParks.find((p) => p.id === selectedBusParkId) ?? null,
    [busParks, selectedBusParkId]
  );

  const transportCharge = selectedBusPark ? selectedBusPark.transportCharge : 0;
  const totalAmount = subtotal + transportCharge;

  const handleSelectPark = (parkId: string) => {
    setSelectedBusParkId(parkId);
    setBusParkConfirmed(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!selectedBusPark) {
      setError("Please select an approved bus park for order pickup.");
      return;
    }

    if (!busParkConfirmed) {
      setError("Please confirm your selected pickup bus park before placing your order.");
      return;
    }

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
          busParkId: selectedBusPark.id,
          busParkConfirmed,
          gateway,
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
        authorizationUrl?: string;
        paymentUrl?: string;
        confirmationUrl?: string;
      };

      const targetUrl = data.authorizationUrl || data.paymentUrl || data.confirmationUrl;
      if (!res.ok || !targetUrl) {
        setError(data.error || "Unable to place order. Please try again.");
        setSubmitting(false);
        return;
      }

      if (targetUrl.startsWith("http://") || targetUrl.startsWith("https://")) {
        window.location.href = targetUrl;
      } else {
        router.push(targetUrl);
      }
    } catch {
      setError("Network error while placing order.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181A1F]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-12 lg:py-16 focus:outline-none"
      >
        <div className="border-b border-[#DCE1EA] pb-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#9E1B24]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#525866]">
              BUS PARK PICKUP CHECKOUT // KANTO LUXURY WEARS
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em]">
            Checkout
          </h1>
          <p className="mt-1 text-xs text-[#525866]">
            No residential address required. Select an approved nearby bus park and collect your order at your convenience.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 border border-[#DCE1EA] bg-[#F2F4F8] p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#525866]">
              Your shopping bag is empty.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex bg-[#181A1F] px-7 py-3 font-mono text-xs uppercase tracking-[0.16em] text-white hover:bg-[#9E1B24]"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            {/* Left: Customer Info & Bus Park Selection */}
            <div className="lg:col-span-7 space-y-6">
              {error && (
                <div className="border border-[#9E1B24] bg-[#9E1B24]/5 p-4 font-mono text-xs text-[#9E1B24]">
                  {error}
                </div>
              )}

              {/* 1. Customer Information */}
              <div className="border border-[#DCE1EA] p-6 space-y-5">
                <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.04em]">
                  1. Customer Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Adaeze Okafor"
                      className="w-full border border-[#DCE1EA] px-3.5 py-2.5 text-sm focus:border-[#181A1F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full border border-[#DCE1EA] px-3.5 py-2.5 text-sm focus:border-[#181A1F] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#DCE1EA] px-3.5 py-2.5 text-sm focus:border-[#181A1F] focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. Choose Your Nearest Bus Park */}
              <div className="border border-[#DCE1EA] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.04em]">
                      2. Choose Your Nearest Bus Park *
                    </h2>
                    <p className="text-xs text-[#525866] mt-0.5">
                      {locationStatus === "granted" && !manualMode
                        ? "Showing approved pickup parks sorted by distance from your location."
                        : "Select your State and City/Town or allow location access to find nearby pickup parks."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={requestLocation}
                      className="inline-flex items-center gap-1.5 border border-[#181A1F] px-3 py-1.5 font-mono text-[10px] uppercase hover:bg-[#181A1F] hover:text-white transition-colors"
                    >
                      <Navigation className="h-3 w-3" />
                      <span>Use My Location</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualMode((v) => !v)}
                      className="border border-[#DCE1EA] px-3 py-1.5 font-mono text-[10px] uppercase hover:border-[#181A1F]"
                    >
                      {manualMode ? "Show Proximity List" : "Filter by State / City"}
                    </button>
                  </div>
                </div>

                {/* Manual Selection Fallback */}
                {(manualMode || locationStatus === "denied") && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F2F4F8] p-4 border border-[#DCE1EA]">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                        State
                      </label>
                      <select
                        value={selectedState}
                        onChange={(e) => {
                          setSelectedState(e.target.value);
                          setSelectedCity("");
                        }}
                        className="w-full border border-[#DCE1EA] bg-white px-3 py-2 text-xs"
                      >
                        <option value="">All States</option>
                        {states.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                        City / Town
                      </label>
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        disabled={!selectedState}
                        className="w-full border border-[#DCE1EA] bg-white px-3 py-2 text-xs disabled:opacity-50"
                      >
                        <option value="">All Cities / Towns</option>
                        {availableCities.map((ct) => (
                          <option key={ct} value={ct}>
                            {ct}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Bus Parks List */}
                {loadingParks ? (
                  <p className="py-6 text-center font-mono text-xs text-[#525866]">
                    Locating approved KANTO pickup bus parks...
                  </p>
                ) : displayedParks.length === 0 ? (
                  <p className="py-6 text-center font-mono text-xs text-[#9E1B24]">
                    No active bus parks match the selected filters. Try another state or city.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                    {displayedParks.map((park) => {
                      const isSelected = selectedBusParkId === park.id;
                      return (
                        <label
                          key={park.id}
                          className={`block border p-4 cursor-pointer transition-colors ${
                            isSelected
                              ? "border-[#181A1F] bg-[#F2F4F8]"
                              : "border-[#DCE1EA] hover:border-[#181A1F]/60"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="busPark"
                                checked={isSelected}
                                onChange={() => handleSelectPark(park.id)}
                                className="mt-1 h-4 w-4 accent-[#9E1B24]"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm">
                                    {park.name}
                                  </span>
                                  {park.distanceKm !== null && (
                                    <span className="inline-flex items-center gap-1 bg-[#181A1F] text-white px-2 py-0.5 font-mono text-[10px]">
                                      <MapPin className="h-2.5 w-2.5" />
                                      ~{park.distanceKm.toFixed(1)} km away
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#525866] mt-1">
                                  {park.address} ({park.city}, {park.state})
                                </p>
                                <p className="font-mono text-[10px] text-[#71717A] mt-1">
                                  {park.pickupInstructions}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 font-mono">
                              <p className="text-[10px] uppercase text-[#525866]">
                                Transport
                              </p>
                              <p className="text-xs font-bold">
                                {park.transportCharge === 0
                                  ? "FREE"
                                  : formatPriceDetailed(park.transportCharge)}
                              </p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}

                {selectedBusPark && (
                  <label className="flex items-start gap-2.5 border border-[#181A1F] bg-[#F2F4F8] p-3.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={busParkConfirmed}
                      onChange={(e) => setBusParkConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E1B24]"
                    />
                    <span>
                      I confirm my pickup location:{" "}
                      <strong>{selectedBusPark.name}</strong> —{" "}
                      {selectedBusPark.address} (Transport Charge:{" "}
                      <strong>
                        {selectedBusPark.transportCharge === 0
                          ? "FREE"
                          : formatPriceDetailed(selectedBusPark.transportCharge)}
                      </strong>
                      ).
                    </span>
                  </label>
                )}

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#525866] mb-1.5">
                    Additional Pickup Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Preferred collection time or alternate recipient phone number"
                    className="w-full border border-[#DCE1EA] px-3.5 py-2 text-sm focus:border-[#181A1F] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Checkout Summary */}
            <aside className="lg:col-span-5 border border-[#181A1F] bg-[#F2F4F8] p-6 h-fit">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.04em]">
                3. Checkout Summary
              </h2>

              <ul className="mt-5 divide-y divide-[#DCE1EA] border-t border-b border-[#DCE1EA]">
                {items.map(({ product, size, quantity }) => (
                  <li
                    key={`${product.id}-${size}`}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-11 object-cover object-top border border-[#DCE1EA]"
                      />
                      <div>
                        <p className="text-xs font-semibold">{product.name}</p>
                        <p className="font-mono text-[10px] uppercase text-[#525866]">
                          Size {size} · {product.colorway} · Qty {quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold">
                      {formatPriceDetailed(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {selectedBusPark && (
                <div className="mt-4 border border-[#DCE1EA] bg-white p-3.5 text-xs">
                  <p className="font-mono text-[10px] uppercase text-[#525866]">
                    Selected Pickup Bus Park
                  </p>
                  <p className="font-semibold mt-1">{selectedBusPark.name}</p>
                  <p className="text-[#525866] text-[11px]">
                    {selectedBusPark.address}
                  </p>
                </div>
              )}

              <div className="mt-5 space-y-2.5 font-mono text-xs uppercase tracking-[0.12em]">
                <div className="flex justify-between">
                  <span className="text-[#525866]">Subtotal</span>
                  <span>{formatPriceDetailed(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866]">Transport / Pickup Charge</span>
                  <span>
                    {transportCharge === 0
                      ? "COMPLIMENTARY"
                      : formatPriceDetailed(transportCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#181A1F] pt-3 text-sm font-bold">
                  <span>Total Payable</span>
                  <span>{formatPriceDetailed(totalAmount)}</span>
                </div>
              </div>

              <div className="mt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] mb-2">
                  Payment Gateway (Backend Verified)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(["PAYSTACK", "FLUTTERWAVE"] as const).map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      onClick={() => setGateway(gw)}
                      className={`py-2 px-3 border font-mono text-[11px] uppercase ${
                        gateway === gw
                          ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
                          : "border-[#E5E5E7] bg-white text-[#52525B]"
                      }`}
                    >
                      {gw}
                    </button>
                  ))}
                </div>
              </div>

              <label className="mt-5 flex items-start gap-2.5 text-xs text-[#27272A] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={acceptedPolicies}
                  onChange={(e) => setAcceptedPolicies(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E1B24]"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms-of-service"
                    className="underline text-[#181A1F] hover:text-[#9E1B24]"
                  >
                    Terms of Service
                  </Link>
                  ,{" "}
                  <Link
                    href="/privacy-policy"
                    className="underline text-[#181A1F] hover:text-[#9E1B24]"
                  >
                    Privacy Policy
                  </Link>
                  , and{" "}
                  <Link
                    href="/refund-policy"
                    className="underline text-[#181A1F] hover:text-[#9E1B24]"
                  >
                    Refund Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || !selectedBusPark || !busParkConfirmed}
                className="mt-6 w-full bg-[#9E1B24] py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#181A1F] transition-colors disabled:opacity-50"
              >
                {submitting
                  ? "Placing Order..."
                  : `Confirm & Place Order — ${formatPriceDetailed(totalAmount)} →`}
              </button>

              <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#525866]">
                Instant inventory reservation · Bus park pickup tracking included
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
