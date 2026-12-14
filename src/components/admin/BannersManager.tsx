"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

interface BannerRow {
  id: string;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  destinationUrl: string;
  imageUrl: string;
  placement: string;
  displayOrder: number;
  isActive: boolean;
}

export function BannersManager({
  initialBanners,
}: {
  initialBanners: BannerRow[];
}) {
  const [banners, setBanners] = useState(initialBanners);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("SHOP NOW");
  const [destinationUrl, setDestinationUrl] = useState("/shop");
  const [imageUrl, setImageUrl] = useState("/images/hero-monolith.jpg");
  const [placement, setPlacement] = useState<"HERO" | "MID_PAGE">("HERO");
  const [displayOrder, setDisplayOrder] = useState(initialBanners.length + 1);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setCtaLabel("SHOP NOW");
    setDestinationUrl("/shop");
    setImageUrl("/images/hero-monolith.jpg");
    setPlacement("HERO");
    setDisplayOrder(banners.length + 1);
  };

  const startEdit = (b: BannerRow) => {
    setEditingId(b.id);
    setTitle(b.title);
    setSubtitle(b.subtitle || "");
    setCtaLabel(b.ctaLabel);
    setDestinationUrl(b.destinationUrl);
    setImageUrl(b.imageUrl);
    setPlacement(b.placement === "MID_PAGE" ? "MID_PAGE" : "HERO");
    setDisplayOrder(b.displayOrder);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "banners");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) setImageUrl(data.url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/banners/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            subtitle: subtitle.trim() || null,
            ctaLabel,
            destinationUrl,
            imageUrl,
            placement,
            displayOrder: Number(displayOrder) || 0,
          }),
        });
        const data = (await res.json()) as { banner?: BannerRow };
        if (res.ok && data.banner) {
          setBanners((prev) =>
            prev
              .map((b) => (b.id === editingId ? data.banner! : b))
              .sort((a, b) => a.displayOrder - b.displayOrder)
          );
          resetForm();
        }
      } else {
        const res = await fetch("/api/admin/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            subtitle,
            ctaLabel,
            destinationUrl,
            imageUrl,
            placement,
            displayOrder: Number(displayOrder) || banners.length + 1,
          }),
        });
        const data = (await res.json()) as { banner?: BannerRow };
        if (res.ok && data.banner) {
          setBanners((prev) =>
            [...prev, data.banner!].sort((a, b) => a.displayOrder - b.displayOrder)
          );
          resetForm();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b: BannerRow) => {
    const res = await fetch(`/api/admin/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    if (res.ok) {
      setBanners((prev) =>
        prev.map((x) => (x.id === b.id ? { ...x, isActive: !x.isActive } : x))
      );
    }
  };

  const moveOrder = async (b: BannerRow, delta: -1 | 1) => {
    const nextOrder = Math.max(0, b.displayOrder + delta);
    const res = await fetch(`/api/admin/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayOrder: nextOrder }),
    });
    if (res.ok) {
      setBanners((prev) =>
        prev
          .map((x) => (x.id === b.id ? { ...x, displayOrder: nextOrder } : x))
          .sort((a, b2) => a.displayOrder - b2.displayOrder)
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBanners((prev) => prev.filter((b) => b.id !== id));
      if (editingId === id) resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Promotional Banners
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Create, edit, reorder, and toggle homepage hero slides and mid-page editorial banners.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-[#E5E5E7] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase font-bold">
            {editingId ? "Edit Banner" : "New Promotional Banner"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-[10px] uppercase text-[#52525B] underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="AUTUMN DROP 01"
              className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Limited capsule"
              className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Destination URL
            </label>
            <input
              type="text"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Placement &amp; Order
            </label>
            <div className="flex gap-2">
              <select
                value={placement}
                onChange={(e) =>
                  setPlacement(e.target.value as "HERO" | "MID_PAGE")
                }
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
              >
                <option value="HERO">Hero Slide</option>
                <option value="MID_PAGE">Mid-Page Banner</option>
              </select>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-20 border border-[#E5E5E7] px-2 py-2 font-mono text-xs"
                title="Display order"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[240px]">
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Banner Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
              />
              <label className="border border-[#E5E5E7] px-3 py-2 font-mono text-xs uppercase cursor-pointer hover:bg-[#F5F5F6]">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              CTA Label
            </label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-40 border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0B0B0C] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429]"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Banner"
              : "+ Add Banner"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className="border border-[#E5E5E7] bg-white overflow-hidden flex flex-col"
          >
            <img
              src={b.imageUrl}
              alt={b.title}
              className="h-44 w-full object-cover border-b border-[#E5E5E7]"
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-[#D90429]">
                    {b.placement} · Order #{b.displayOrder}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className={`font-mono text-[10px] uppercase px-2 py-0.5 ${
                      b.isActive
                        ? "bg-[#0B0B0C] text-white"
                        : "bg-[#F5F5F6] text-[#52525B]"
                    }`}
                  >
                    {b.isActive ? "Active" : "Inactive"}
                  </button>
                </div>
                <h3 className="font-display text-lg font-bold uppercase mt-1">
                  {b.title}
                </h3>
                {b.subtitle && (
                  <p className="text-xs text-[#52525B]">{b.subtitle}</p>
                )}
                <p className="font-mono text-[10px] text-[#52525B] mt-1">
                  → {b.destinationUrl}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[#F5F5F6] pt-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveOrder(b, -1)}
                    className="p-1.5 border border-[#E5E5E7] hover:bg-[#F5F5F6]"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(b, 1)}
                    className="p-1.5 border border-[#E5E5E7] hover:bg-[#F5F5F6]"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(b)}
                    className="font-mono text-[10px] uppercase text-[#0B0B0C] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="font-mono text-[10px] uppercase text-[#D90429] hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
