"use client";

import React, { useState } from "react";

interface StoreConfigData {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  currencySymbol: string;
  defaultDeliveryFee: number;
  freeShippingThreshold: number;
  deliveryRulesJson: string;
  lowStockDefaultThreshold: number;
}

export function SettingsManager({
  initialConfig,
}: {
  initialConfig: StoreConfigData;
}) {
  const [form, setForm] = useState(initialConfig);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Store Settings
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Configure store details, delivery fees, free-shipping threshold, and stock alert defaults.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="border border-[#E5E5E7] bg-white p-6 space-y-5"
      >
        {savedMsg && (
          <div className="border border-[#0B0B0C] bg-[#F5F5F6] p-3 font-mono text-xs">
            Settings saved successfully.
          </div>
        )}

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
              Currency Code / Symbol
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-24 border border-[#E5E5E7] px-3 py-2 font-mono text-sm uppercase"
              />
              <input
                type="text"
                value={form.currencySymbol}
                onChange={(e) =>
                  setForm({ ...form, currencySymbol: e.target.value })
                }
                className="w-20 border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Default Delivery Fee
            </label>
            <input
              type="number"
              step="0.01"
              value={form.defaultDeliveryFee}
              onChange={(e) =>
                setForm({ ...form, defaultDeliveryFee: Number(e.target.value) })
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Free Shipping Threshold
            </label>
            <input
              type="number"
              step="0.01"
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
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Default Low-Stock Alert
            </label>
            <input
              type="number"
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
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
            State Delivery Rules (JSON Array)
          </label>
          <textarea
            rows={3}
            value={form.deliveryRulesJson}
            onChange={(e) =>
              setForm({ ...form, deliveryRulesJson: e.target.value })
            }
            className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#D90429] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#0B0B0C]"
        >
          {saving ? "Saving..." : "Save Store Settings"}
        </button>
      </form>
    </div>
  );
}
