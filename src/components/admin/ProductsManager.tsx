"use client";

import React, { useState } from "react";

interface CategoryOption {
  id: string;
  name: string;
}

interface ProductItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description: string;
  details: string;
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
  variations: Array<{ id: string; size: string; stock: number; lowStockThreshold: number }>;
}

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

export function ProductsManager({
  initialProducts,
  categories,
}: {
  initialProducts: ProductItem[];
  categories: CategoryOption[];
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [price, setPrice] = useState("150");
  const [discountPrice, setDiscountPrice] = useState("");
  const [badge, setBadge] = useState("NEW DROP");
  const [colorway, setColorway] = useState("Obsidian Black");
  const [description, setDescription] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>(["/images/product-trench.jpg"]);
  const [sizeStocks, setSizeStocks] = useState<Record<string, number>>({
    S: 5,
    M: 10,
    L: 8,
    XL: 3,
  });
  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSku("");
    setCategoryId(categories[0]?.id || "");
    setPrice("150");
    setDiscountPrice("");
    setBadge("NEW DROP");
    setColorway("Obsidian Black");
    setDescription("");
    setImageUrls(["/images/product-trench.jpg"]);
    setSizeStocks({ S: 5, M: 10, L: 8, XL: 3 });
    setIsFeatured(true);
    setIsBestSeller(false);
    setIsNewArrival(true);
    setIsPublished(true);
    setError(null);
  };

  const openEdit = (p: ProductItem) => {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.categoryId);
    setPrice(String(p.price));
    setDiscountPrice(p.discountPrice ? String(p.discountPrice) : "");
    setBadge(p.badge || "");
    setColorway(p.colorway);
    setDescription(p.description);
    setImageUrls(
      p.images.length > 0 ? p.images.map((i) => i.url) : ["/images/product-trench.jpg"]
    );
    const nextStocks: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
    for (const v of p.variations) {
      nextStocks[v.size] = v.stock;
    }
    setSizeStocks(nextStocks);
    setIsFeatured(p.isFeatured);
    setIsBestSeller(p.isBestSeller);
    setIsNewArrival(p.isNewArrival);
    setIsPublished(p.isPublished);
    setShowForm(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed");
      } else {
        setImageUrls((prev) => [...prev.filter(Boolean), data.url!]);
      }
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name,
      sku,
      categoryId,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      badge: badge || null,
      colorway,
      description,
      isFeatured,
      isBestSeller,
      isNewArrival,
      isPublished,
      images: imageUrls
        .filter((u) => u.trim())
        .map((url, idx) => ({ url, isPrimary: idx === 0 })),
      variations: Object.entries(sizeStocks).map(([size, stock]) => ({
        size,
        stock: Number(stock) || 0,
      })),
    };

    try {
      const res = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { product?: ProductItem; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Failed to save product");
        setSaving(false);
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product! : p))
        );
      } else {
        setProducts((prev) => [data.product!, ...prev]);
      }

      setShowForm(false);
      resetForm();
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProductItem) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: ProductItem };
      setProducts((prev) => prev.map((x) => (x.id === p.id ? data.product : x)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      const data = (await res.json()) as { error?: string };
      alert(data.error || "Cannot delete product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E7] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Product Management
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Create, edit, publish, and manage product photography and size stock.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
          className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429]"
        >
          {showForm ? "Close Form" : "+ New Product"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="border border-[#0B0B0C] bg-white p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold uppercase">
            {editingId ? "Edit Product" : "Create New Product"}
          </h2>

          {error && (
            <div className="border border-[#D90429] bg-[#D90429]/5 p-3 font-mono text-xs text-[#D90429]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                SKU *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editingId)}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="KW-OUT-09"
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm uppercase disabled:bg-[#F5F5F6]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs uppercase"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Regular Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Discounted Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional"
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Colorway
              </label>
              <input
                type="text"
                value={colorway}
                onChange={(e) => setColorway(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
                Badge
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
              >
                <option value="">None</option>
                <option value="NEW DROP">NEW DROP</option>
                <option value="LIMITED">LIMITED</option>
                <option value="LOW STOCK">LOW STOCK</option>
                <option value="ARCHIVE">ARCHIVE</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#E5E5E7] px-3 py-2 text-sm"
            />
          </div>

          {/* Images */}
          <div className="space-y-2">
            <label className="block font-mono text-[10px] uppercase text-[#52525B]">
              Product Images (Upload or Paste URL)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUpload}
                className="text-xs font-mono"
              />
              {uploading && (
                <span className="font-mono text-xs text-[#D90429]">
                  Uploading...
                </span>
              )}
            </div>
            <div className="space-y-2">
              {imageUrls.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) =>
                      setImageUrls((prev) =>
                        prev.map((u, i) => (i === idx ? e.target.value : u))
                      )
                    }
                    className="flex-1 border border-[#E5E5E7] px-3 py-1.5 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="px-2 py-1 font-mono text-xs text-[#D90429]"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setImageUrls((prev) => [...prev, ""])}
                className="font-mono text-[11px] uppercase text-[#0B0B0C] hover:text-[#D90429]"
              >
                + Add Image URL
              </button>
            </div>
          </div>

          {/* Per-Size Stock */}
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-2">
              Variation Stock Quantities
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DEFAULT_SIZES.map((sz) => (
                <div key={sz} className="border border-[#E5E5E7] p-3">
                  <span className="font-mono text-xs font-bold">{sz}</span>
                  <input
                    type="number"
                    min={0}
                    value={sizeStocks[sz] ?? 0}
                    onChange={(e) =>
                      setSizeStocks((prev) => ({
                        ...prev,
                        [sz]: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full border border-[#E5E5E7] px-2 py-1 font-mono text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-6 font-mono text-xs uppercase">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="accent-[#D90429]"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#D90429]"
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="accent-[#D90429]"
              />
              New Arrival
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="accent-[#D90429]"
              />
              Best Seller
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#D90429] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#0B0B0C]"
            >
              {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {products.map((p) => {
              const totalStock = p.variations.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]?.url || "/images/product-trench.jpg"}
                        alt={p.name}
                        className="h-12 w-10 object-cover border border-[#E5E5E7]"
                      />
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="font-mono text-[10px] text-[#52525B]">
                          {p.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono uppercase">{p.category.name}</td>
                  <td className="p-4 font-mono">
                    {p.discountPrice ? (
                      <>
                        <span className="font-bold">${p.discountPrice}</span>{" "}
                        <span className="line-through text-[#71717A]">
                          ${p.price}
                        </span>
                      </>
                    ) : (
                      <span className="font-bold">${p.price}</span>
                    )}
                  </td>
                  <td className="p-4 font-mono">{totalStock} units</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                        p.isPublished
                          ? "bg-[#0B0B0C] text-white"
                          : "bg-[#E5E5E7] text-[#52525B]"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="p-4 text-right space-x-3 font-mono text-[11px] uppercase">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-[#0B0B0C] hover:text-[#D90429]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="text-[#D90429] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
