"use client";

import React, { useState } from "react";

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
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("SHOP NOW");
  const [destinationUrl, setDestinationUrl] = useState("/shop");
  const [imageUrl, setImageUrl] = useState("/images/hero-monolith.jpg");
  const [placement, setPlacement] = useState<"HERO" | "MID_PAGE">("HERO");
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) setImageUrl(data.url);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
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
          displayOrder: banners.length + 1,
        }),
      });
      const data = (await res.json()) as { banner?: BannerRow };
      if (res.ok && data.banner) {
        setBanners((prev) => [...prev, data.banner!]);
        setTitle("");
        setSubtitle("");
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

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    if (res.ok) setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Promotional Banners
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Control homepage hero slides and mid-page editorial banners. Only active banners appear on the storefront.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="border border-[#E5E5E7] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Banner Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="CRIMSON WINTER DROP"
              className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              CTA Label
            </label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Placement
            </label>
            <select
              value={placement}
              onChange={(e) =>
                setPlacement(e.target.value as "HERO" | "MID_PAGE")
              }
              className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
            >
              <option value="HERO">HERO SLIDE</option>
              <option value="MID_PAGE">MID-PAGE CAMPAIGN</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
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
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL"
            className="flex-1 border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
          />
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="font-mono text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0B0B0C] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429]"
          >
            {saving ? "Adding..." : "+ Add Banner"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className="border border-[#E5E5E7] bg-white p-4 flex gap-4 items-center"
          >
            <img
              src={b.imageUrl}
              alt={b.title}
              className="h-24 w-20 object-cover border border-[#E5E5E7] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="font-mono text-[10px] uppercase text-[#D90429]">
                {b.placement} · Order {b.displayOrder}
              </span>
              <p className="font-semibold text-sm truncate">{b.title}</p>
              <p className="font-mono text-[10px] text-[#52525B] truncate">
                → {b.destinationUrl}
              </p>
              <div className="mt-3 flex items-center gap-3 font-mono text-[10px] uppercase">
                <button
                  type="button"
                  onClick={() => toggleActive(b)}
                  className={`px-2 py-0.5 ${
                    b.isActive
                      ? "bg-[#0B0B0C] text-white"
                      : "bg-[#E5E5E7] text-[#52525B]"
                  }`}
                >
                  {b.isActive ? "Active" : "Inactive"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="text-[#D90429] hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
