"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Star, Trash2, Upload } from "lucide-react";
import { formatAdminNgn } from "@/lib/currency";

interface CategoryOption {
  id: string;
  name: string;
  slug?: string;
}

interface VariationItem {
  id?: string;
  size: string;
  color: string;
  stock: number;
  lowStockThreshold?: number;
}

interface ImageItem {
  id?: string;
  url: string;
  isPrimary: boolean;
}

interface ProductItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description: string;
  details: string;
  tags?: string;
  price: number;
  discountPrice: number | null;
  badge: string | null;
  colorway: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isPublished: boolean;
  categoryId: string;
  category: CategoryOption;
  images: Array<{ id: string; url: string; isPrimary: boolean }>;
  variations: Array<{
    id: string;
    size: string;
    color: string;
    stock: number;
    lowStockThreshold: number;
  }>;
}

const APPAREL_PRESET_SIZES = ["S", "M", "L", "XL", "XXL"];
const SHOE_PRESET_SIZES = ["39", "40", "41", "42", "43", "44", "45", "46"];
const ACCESSORY_PRESET_SIZES = ["ONE SIZE", "S", "M", "L"];

function isShoeCategory(cat?: CategoryOption): boolean {
  if (!cat) return false;
  const slug = (cat.slug || "").toLowerCase();
  const name = cat.name.toLowerCase();
  return slug === "shoes" || name.includes("shoe") || name.includes("footwear");
}

function isAccessoryCategory(cat?: CategoryOption): boolean {
  if (!cat) return false;
  const slug = (cat.slug || "").toLowerCase();
  const name = cat.name.toLowerCase();
  return slug === "accessories" || name.includes("accessor");
}

function getPresetSizesForCategory(cat?: CategoryOption): string[] {
  if (isShoeCategory(cat)) return SHOE_PRESET_SIZES;
  if (isAccessoryCategory(cat)) return ACCESSORY_PRESET_SIZES;
  return APPAREL_PRESET_SIZES;
}

function getDefaultSizesForCategory(cat?: CategoryOption): string[] {
  if (isShoeCategory(cat)) return ["40", "41", "42", "43", "44", "45"];
  if (isAccessoryCategory(cat)) return ["ONE SIZE"];
  return ["S", "M", "L", "XL"];
}

function parseTags(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function ProductsManager({
  initialProducts,
  categories,
  canManage = true,
}: {
  initialProducts: ProductItem[];
  categories: CategoryOption[];
  canManage?: boolean;
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [sellingPrice, setSellingPrice] = useState("");
  const [previousPrice, setPreviousPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [description, setDescription] = useState("");

  const [images, setImages] = useState<ImageItem[]>([]);

  const [sizes, setSizes] = useState<string[]>(() =>
    getDefaultSizesForCategory(categories[0])
  );
  const [customSize, setCustomSize] = useState("");
  const [colors, setColors] = useState<string[]>(["Black"]);
  const [newColor, setNewColor] = useState("");
  const [variationStocks, setVariationStocks] = useState<Record<string, number>>({});

  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = (preferredCategoryId?: string) => {
    const nextCategoryId = preferredCategoryId || categories[0]?.id || "";
    const nextCategory = categories.find((c) => c.id === nextCategoryId);
    setEditingId(null);
    setName("");
    setSku("");
    setCategoryId(nextCategoryId);
    setSellingPrice("");
    setPreviousPrice("");
    setBadge("");
    setTagsInput("");
    setDescription("");
    setImages([]);
    setSizes(getDefaultSizesForCategory(nextCategory));
    setColors(["Black"]);
    setVariationStocks({});
    setIsFeatured(true);
    setIsBestSeller(false);
    setIsNewArrival(true);
    setIsPublished(true);
    setError(null);
  };

  const handleCategoryChange = (nextCategoryId: string) => {
    setCategoryId(nextCategoryId);
    if (!editingId) {
      const nextCategory = categories.find((c) => c.id === nextCategoryId);
      setSizes(getDefaultSizesForCategory(nextCategory));
    }
  };

  const openEdit = (p: ProductItem) => {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.categoryId);

    if (p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price) {
      setSellingPrice(String(p.discountPrice));
      setPreviousPrice(String(p.price));
    } else {
      setSellingPrice(String(p.price));
      setPreviousPrice("");
    }

    setBadge(p.badge || "");
    setTagsInput(parseTags(p.tags).join(", "));
    setDescription(p.description);
    setImages(
      p.images.length > 0
        ? p.images.map((i, idx) => ({
            id: i.id,
            url: i.url,
            isPrimary: i.isPrimary || idx === 0,
          }))
        : [{ url: "/images/product-trench.jpg", isPrimary: true }]
    );

    const uniqueSizes = Array.from(
      new Set(p.variations.map((v) => v.size.toUpperCase()))
    );
    const uniqueColors = Array.from(
      new Set(p.variations.map((v) => v.color || p.colorway || "Default"))
    );
    setSizes(uniqueSizes.length > 0 ? uniqueSizes : ["S", "M", "L", "XL"]);
    setColors(
      uniqueColors.length > 0 ? uniqueColors : [p.colorway || "Obsidian Black"]
    );

    const nextStocks: Record<string, number> = {};
    for (const v of p.variations) {
      const col = v.color || p.colorway || "Default";
      nextStocks[`${v.size.toUpperCase()}::${col}`] = v.stock;
    }
    setVariationStocks(nextStocks);

    setIsFeatured(p.isFeatured);
    setIsBestSeller(p.isBestSeller);
    setIsNewArrival(p.isNewArrival);
    setIsPublished(p.isPublished);
    setShowForm(true);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "products");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setError(data.error || "Image upload failed");
      return null;
    }
    return data.url;
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadFile(file);
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => {
          const hasPrimary = prev.some((i) => i.isPrimary);
          const appended = uploadedUrls.map((url, idx) => ({
            url,
            isPrimary: !hasPrimary && prev.length === 0 && idx === 0,
          }));
          return [...prev, ...appended];
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceImage = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadFile(file);
      if (url) {
        setImages((prev) =>
          prev.map((img, i) => (i === idx ? { ...img, url } : img))
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const setPrimaryImage = (idx: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({ ...img, isPrimary: i === idx }))
    );
  };

  const moveImage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const toggleSize = (sz: string) => {
    const upper = sz.toUpperCase();
    setSizes((prev) =>
      prev.includes(upper) ? prev.filter((s) => s !== upper) : [...prev, upper]
    );
  };

  const addCustomSize = () => {
    const val = customSize.trim().toUpperCase();
    if (!val || sizes.includes(val)) return;
    setSizes((prev) => [...prev, val]);
    setCustomSize("");
  };

  const addColor = () => {
    const val = newColor.trim();
    if (!val || colors.some((c) => c.toLowerCase() === val.toLowerCase())) return;
    setColors((prev) => [...prev, val]);
    setNewColor("");
  };

  const removeColor = (col: string) => {
    if (colors.length <= 1) return;
    setColors((prev) => prev.filter((c) => c !== col));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setError(null);

    try {
      const sellNum = Number(sellingPrice);
      const prevNum = previousPrice.trim()
        ? Number(previousPrice)
        : null;
      const price = prevNum && prevNum > sellNum ? prevNum : sellNum;
      const discountPrice = prevNum && prevNum > sellNum ? sellNum : null;

      const variationsPayload: VariationItem[] = [];
      for (const color of colors) {
        for (const size of sizes) {
          const stock = Math.max(
            0,
            Math.floor(Number(variationStocks[`${size}::${color}`] ?? 0))
          );
          variationsPayload.push({ size, color, stock });
        }
      }

      if (variationsPayload.length === 0) {
        setError("Select at least one size and one colour.");
        setSaving(false);
        return;
      }

      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        name,
        sku,
        categoryId,
        price,
        discountPrice,
        badge: badge || null,
        colorway: colors[0] || "Obsidian Black",
        tags,
        description,
        isFeatured,
        isBestSeller,
        isNewArrival,
        isPublished,
        images: images.map((img) => ({
          url: img.url,
          isPrimary: img.isPrimary,
        })),
        variations: variationsPayload,
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        product?: ProductItem;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setError(data.error || "Failed to save product");
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product! : p))
        );
      } else {
        setProducts((prev) => [data.product!, ...prev]);
      }

      resetForm();
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (p: ProductItem) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, isPublished: !p.isPublished } : item
        )
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Delete this product? Historical order records will be preserved."
      )
    )
      return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      const data = (await res.json()) as { error?: string };
      alert(data.error || "Failed to delete product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Product Management
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Manage catalog listings, multi-image galleries, and independent size × colour variations.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              resetForm(categoryFilter !== "ALL" ? categoryFilter : undefined);
              setShowForm((v) => !v);
            }}
            className="bg-[#181A1F] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors"
          >
            {showForm ? "Close Form" : "+ New Product"}
          </button>
        )}
      </div>

      {showForm && canManage && (
        <form
          onSubmit={handleSubmit}
          className="border border-[#DCE1EA] bg-white p-6 space-y-6"
        >
          <h2 className="font-display text-lg font-bold uppercase">
            {editingId ? "Edit Product" : "Create New Product"}
          </h2>

          {error && (
            <div className="border border-[#9E1B24] bg-[#9E1B24]/5 p-3 text-xs text-[#9E1B24]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vintage Floral Cuban Shirt"
                className="w-full border border-[#DCE1EA] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Base SKU *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editingId)}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="KNT-CUB-01"
                className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-sm uppercase disabled:bg-[#F2F4F8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full border border-[#DCE1EA] px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Selling Price (₦ NGN) *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Previous Price (₦ NGN, Optional)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={previousPrice}
                onChange={(e) => setPreviousPrice(e.target.value)}
                placeholder="e.g. 25000 (if discounted)"
                className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Badge &amp; Tags
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="NEW DROP"
                  className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-xs uppercase"
                />
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="silk, resort, drop"
                  className="w-full border border-[#DCE1EA] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Product Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#DCE1EA] px-3 py-2 text-sm"
            />
          </div>

          {/* Product Images: Multi-upload, Reorder, Primary, Replace, Delete */}
          <div className="space-y-3 border-t border-[#DCE1EA] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-mono text-[10px] uppercase text-[#525866]">
                Product Images * (Select primary, reorder, replace, or upload multiple)
              </label>
              <label className="inline-flex items-center gap-1.5 border border-[#181A1F] px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer hover:bg-[#181A1F] hover:text-white transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Images"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleMultiUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {images.map((img, idx) => (
                <div
                  key={`${img.url}-${idx}`}
                  className={`border p-2.5 flex items-center gap-3 ${
                    img.isPrimary
                      ? "border-[#9E1B24] bg-[#9E1B24]/5"
                      : "border-[#DCE1EA]"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`Product ${idx + 1}`}
                    className="h-14 w-12 object-cover border border-[#DCE1EA] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      type="text"
                      value={img.url}
                      onChange={(e) =>
                        setImages((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, url: e.target.value } : item
                          )
                        )
                      }
                      className="w-full border border-[#DCE1EA] px-2 py-1 font-mono text-[10px]"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[9px] uppercase border ${
                          img.isPrimary
                            ? "bg-[#9E1B24] text-white border-[#9E1B24]"
                            : "border-[#DCE1EA] text-[#525866]"
                        }`}
                      >
                        <Star className="h-2.5 w-2.5" />
                        {img.isPrimary ? "Primary" : "Set Primary"}
                      </button>
                      <label className="px-1.5 py-0.5 font-mono text-[9px] uppercase border border-[#DCE1EA] cursor-pointer hover:bg-[#F2F4F8]">
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleReplaceImage(idx, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        className="p-0.5 border border-[#DCE1EA]"
                        title="Move left/up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        className="p-0.5 border border-[#DCE1EA]"
                        title="Move right/down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="p-0.5 text-[#9E1B24]"
                          title="Remove image"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sizes & Colours Variation Matrix */}
          <div className="space-y-4 border-t border-[#DCE1EA] pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-2">
                  Available Sizes *
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {(() => {
                    const activeCategory = categories.find(
                      (c) => c.id === categoryId
                    );
                    const presetSizes = getPresetSizesForCategory(activeCategory);
                    return (
                      <>
                        {presetSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleSize(sz)}
                            className={`px-3 py-1 font-mono text-xs border ${
                              sizes.includes(sz)
                                ? "border-[#181A1F] bg-[#181A1F] text-white"
                                : "border-[#DCE1EA] bg-white text-[#525866]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                        {sizes
                          .filter((s) => !presetSizes.includes(s))
                          .map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => toggleSize(sz)}
                              className="px-3 py-1 font-mono text-xs border border-[#181A1F] bg-[#181A1F] text-white"
                            >
                              {sz} ×
                            </button>
                          ))}
                      </>
                    );
                  })()}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="Custom size (e.g. 32)"
                    className="border border-[#DCE1EA] px-2.5 py-1 font-mono text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="border border-[#DCE1EA] px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#F2F4F8]"
                  >
                    + Add Size
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-2">
                  Available Colours *
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {colors.map((col) => (
                    <span
                      key={col}
                      className="inline-flex items-center gap-1.5 border border-[#181A1F] bg-[#F2F4F8] px-2.5 py-1 font-mono text-xs"
                    >
                      {col}
                      {colors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColor(col)}
                          className="text-[#9E1B24] font-bold"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    placeholder="Add colour (e.g. Green, Brown)"
                    className="border border-[#DCE1EA] px-2.5 py-1 text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={addColor}
                    className="border border-[#DCE1EA] px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#F2F4F8]"
                  >
                    + Add Colour
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#525866] mb-2">
                Stock Quantity per Size &amp; Colour Variation *
              </label>
              <div className="border border-[#DCE1EA] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F2F4F8] border-b border-[#DCE1EA] font-mono text-[10px] uppercase text-[#525866]">
                    <tr>
                      <th className="p-2.5">Colour</th>
                      {sizes.map((sz) => (
                        <th key={sz} className="p-2.5">
                          Size {sz}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE1EA]">
                    {colors.map((col) => (
                      <tr key={col}>
                        <td className="p-2.5 font-semibold">{col}</td>
                        {sizes.map((sz) => {
                          const key = `${sz}::${col}`;
                          return (
                            <td key={key} className="p-2">
                              <input
                                type="number"
                                min={0}
                                value={variationStocks[key] ?? 0}
                                onChange={(e) =>
                                  setVariationStocks((prev) => ({
                                    ...prev,
                                    [key]: Number(e.target.value),
                                  }))
                                }
                                className="w-20 border border-[#DCE1EA] px-2 py-1 font-mono text-xs"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured Product</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
              />
              <span>Best Seller</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
              />
              <span>New Arrival</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Published on Storefront</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#9E1B24] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#181A1F] transition-colors disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Save Changes"
                : "Create Product"}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter("ALL")}
          className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] border transition-colors ${
            categoryFilter === "ALL"
              ? "border-[#181A1F] bg-[#181A1F] text-white"
              : "border-[#DCE1EA] bg-white text-[#525866] hover:border-[#181A1F]"
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] border transition-colors ${
                categoryFilter === cat.id
                  ? "border-[#181A1F] bg-[#181A1F] text-white"
                  : "border-[#DCE1EA] bg-white text-[#525866] hover:border-[#181A1F]"
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Products Table */}
      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              {canManage && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {(categoryFilter === "ALL"
              ? products
              : products.filter((p) => p.categoryId === categoryFilter)
            ).map((p) => {
              const totalStock = p.variations.reduce((s, v) => s + v.stock, 0);
              const thumb =
                p.images.find((i) => i.isPrimary)?.url ||
                p.images[0]?.url ||
                "/images/product-trench.jpg";
              return (
                <tr key={p.id} className="hover:bg-[#F2F4F8]/50">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={thumb}
                      alt={p.name}
                      className="h-12 w-10 object-cover border border-[#DCE1EA]"
                    />
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="font-mono text-[10px] text-[#525866]">
                        {p.variations.length} variations
                        {p.isFeatured ? " · Featured" : ""}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-[#525866]">{p.sku}</td>
                  <td className="p-4">{p.category.name}</td>
                  <td className="p-4 font-mono">
                    {p.discountPrice ? (
                      <>
                        <span className="text-[#9E1B24] font-bold">
                          {formatAdminNgn(p.discountPrice)}
                        </span>{" "}
                        <span className="line-through text-[#525866]">
                          {formatAdminNgn(p.price)}
                        </span>
                      </>
                    ) : (
                      <span>{formatAdminNgn(p.price)}</span>
                    )}
                  </td>
                  <td className="p-4 font-mono">{totalStock} units</td>
                  <td className="p-4">
                    {canManage ? (
                      <button
                        type="button"
                        onClick={() => togglePublished(p)}
                        className={`font-mono text-[10px] uppercase px-2 py-1 ${
                          p.isPublished
                            ? "bg-[#181A1F] text-white"
                            : "bg-[#F2F4F8] text-[#525866]"
                        }`}
                      >
                        {p.isPublished ? "Published" : "Draft"}
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] uppercase">
                        {p.isPublished ? "Published" : "Draft"}
                      </span>
                    )}
                  </td>
                  {canManage && (
                    <td className="p-4 text-right space-x-3">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="font-mono text-[10px] uppercase text-[#181A1F] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="font-mono text-[10px] uppercase text-[#9E1B24] hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
