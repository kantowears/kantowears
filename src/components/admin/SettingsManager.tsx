"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ngnToUsd, usdToNgn } from "@/lib/currency";

interface DeliveryRule {
  state: string;
  fee: number;
}

interface StoreConfigData {
  storeName: string;
  storeLogoUrl?: string | null;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  currencySymbol: string;
  defaultDeliveryFee: number;
  freeShippingThreshold: number;
  deliveryRulesJson: string;
  lowStockDefaultThreshold: number;
  promotionalNote?: string | null;
}

function parseRules(jsonStr: string): DeliveryRule[] {
  try {
    const parsed = JSON.parse(jsonStr) as unknown;
    return Array.isArray(parsed)
      ? parsed.map((r: DeliveryRule) => ({
          state: String(r.state || ""),
          fee: Number(r.fee || 0),
        }))
      : [];
  } catch {
    return [];
  }
}

export function SettingsManager({
  initialConfig,
}: {
  initialConfig: StoreConfigData;
}) {
  const [form, setForm] = useState<StoreConfigData>({
    ...initialConfig,
    currency: "NGN",
    currencySymbol: "₦",
    defaultDeliveryFee: usdToNgn(initialConfig.defaultDeliveryFee),
    freeShippingThreshold: usdToNgn(initialConfig.freeShippingThreshold),
    storeLogoUrl: initialConfig.storeLogoUrl || "/images/kanto-logo.png",
    promotionalNote: initialConfig.promotionalNote || "",
  });
  const [rules, setRules] = useState<DeliveryRule[]>(() =>
    parseRules(initialConfig.deliveryRulesJson).map((r) => ({
      ...r,
      fee: usdToNgn(r.fee),
    }))
  );
  const [newState, setNewState] = useState("");
  const [newFee, setNewFee] = useState("24000");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "branding");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, storeLogoUrl: data.url }));
    }
  };

  const addRule = () => {
    const st = newState.trim();
    if (!st) return;
    const next = [...rules, { state: st, fee: Math.max(0, Number(newFee) || 0) }];
    setRules(next);
    setForm((prev) => ({ ...prev, deliveryRulesJson: JSON.stringify(next) }));
    setNewState("");
    setNewFee("24000");
  };

  const removeRule = (idx: number) => {
    const next = rules.filter((_, i) => i !== idx);
    setRules(next);
    setForm((prev) => ({ ...prev, deliveryRulesJson: JSON.stringify(next) }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      const payload = {
        ...form,
        defaultDeliveryFee: ngnToUsd(form.defaultDeliveryFee),
        freeShippingThreshold: ngnToUsd(form.freeShippingThreshold),
        deliveryRulesJson: JSON.stringify(
          rules.map((r) => ({ state: r.state, fee: ngnToUsd(r.fee) }))
        ),
      };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Store Settings
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Administrator-only configuration for store identity, delivery locations &amp; fees, stock alert thresholds, and promotions.
          </p>
        </div>
        <Link
          href="/admin/staff"
          className="border border-[#0B0B0C] px-4 py-2 font-mono text-xs uppercase hover:bg-[#0B0B0C] hover:text-white transition-colors"
        >
          Manage Staff Accounts →
        </Link>
      </div>

      <form
        onSubmit={handleSave}
        className="border border-[#E5E5E7] bg-white p-6 space-y-6"
      >
        {savedMsg && (
          <div className="border border-[#0B0B0C] bg-[#F5F5F6] p-3 font-mono text-xs">
            Settings saved successfully.
          </div>
        )}

        {/* Store Identity & Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Store Name
            </label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Store Logo
            </label>
            <div className="flex items-center gap-2">
              {form.storeLogoUrl && (
                <img
                  src={form.storeLogoUrl}
                  alt="Store Logo"
                  className="h-9 w-9 object-contain border border-[#E5E5E7] bg-[#0B0B0C] p-1"
                />
              )}
              <input
                type="text"
                value={form.storeLogoUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, storeLogoUrl: e.target.value })
                }
                className="flex-1 border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
              />
              <label className="border border-[#E5E5E7] px-3 py-2 font-mono text-[10px] uppercase cursor-pointer hover:bg-[#F5F5F6]">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) =>
                setForm({ ...form, supportEmail: e.target.value })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Support Phone
            </label>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) =>
                setForm({ ...form, supportPhone: e.target.value })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Admin Dashboard Currency
            </label>
            <div className="flex items-center gap-2 border border-[#E5E5E7] bg-[#F5F5F6] px-3 py-2 font-mono text-sm">
              <span>NGN (₦) — Storefront auto-switches NGN / USD by location</span>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Low-Stock Alert Threshold (Default: 10)
            </label>
            <input
              type="number"
              min={1}
              value={form.lowStockDefaultThreshold}
              onChange={(e) =>
                setForm({
                  ...form,
                  lowStockDefaultThreshold: Number(e.target.value),
                })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Default Delivery Fee (₦ NGN)
            </label>
            <input
              type="number"
              step="1"
              min={0}
              value={form.defaultDeliveryFee}
              onChange={(e) =>
                setForm({ ...form, defaultDeliveryFee: Number(e.target.value) })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Free Shipping Threshold (0 to disable)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({
                  ...form,
                  freeShippingThreshold: Number(e.target.value),
                })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {/* Promotional Settings */}
        <div className="border-t border-[#E5E5E7] pt-4">
          <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
            Promotional Ticker / Announcement Note
          </label>
          <input
            type="text"
            value={form.promotionalNote || ""}
            onChange={(e) =>
              setForm({ ...form, promotionalNote: e.target.value })
            }
            placeholder="e.g. COMPLIMENTARY SHIPPING ON ORDERS ABOVE $120"
            className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
          />
        </div>

        {/* Delivery Locations & Fees */}
        <div className="border-t border-[#E5E5E7] pt-4 space-y-3">
          <label className="block font-mono text-[10px] uppercase text-[#52525B]">
            Delivery Locations &amp; Custom Fees
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newState}
              onChange={(e) => setNewState(e.target.value)}
              placeholder="State / Region (e.g. Lagos)"
              className="border border-[#E5E5E7] px-3 py-1.5 text-xs flex-1 min-w-[180px]"
            />
            <input
              type="number"
              step="0.01"
              min={0}
              value={newFee}
              onChange={(e) => setNewFee(e.target.value)}
              placeholder="Fee"
              className="border border-[#E5E5E7] px-3 py-1.5 font-mono text-xs w-28"
            />
            <button
              type="button"
              onClick={addRule}
              className="border border-[#0B0B0C] px-4 py-1.5 font-mono text-[10px] uppercase hover:bg-[#0B0B0C] hover:text-white"
            >
              + Add Location
            </button>
          </div>

          {rules.length > 0 && (
            <div className="border border-[#E5E5E7] divide-y divide-[#E5E5E7]">
              {rules.map((r, idx) => (
                <div
                  key={`${r.state}-${idx}`}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span>{r.state}</span>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-semibold">
                      ₦{Math.round(r.fee).toLocaleString("en-NG")}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRule(idx)}
                      className="font-mono text-[10px] uppercase text-[#D90429] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#0B0B0C] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429] transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Store Settings"}
        </button>
      </form>
    </div>
  );
}
