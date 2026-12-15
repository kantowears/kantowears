"use client";

import React, { useState } from "react";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  displayOrder: number;
  isActive: boolean;
  showOnHomepage: boolean;
  _count?: { products: number };
}

export function CategoriesManager({
  initialCategories,
  initialError = null,
}: {
  initialCategories: CategoryRow[];
  initialError?: string | null;
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [displayOrder, setDisplayOrder] = useState(initialCategories.length + 1);
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
    setDisplayOrder(categories.length + 1);
    setShowOnHomepage(true);
  };

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || "");
    setImage(cat.image || "");
    setDisplayOrder(cat.displayOrder);
    setShowOnHomepage(cat.showOnHomepage);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "categories");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        setImage(data.url);
      } else {
        alert(data.error || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/categories/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description: description.trim() || null,
            image: image.trim() || null,
            displayOrder: Number(displayOrder) || 0,
            showOnHomepage,
          }),
        });
        const data = (await res.json()) as { category?: CategoryRow; error?: string };
        if (res.ok && data.category) {
          setCategories((prev) =>
            prev.map((c) =>
              c.id === editingId
                ? { ...data.category!, _count: c._count }
                : c
            )
          );
          resetForm();
        } else {
          alert(data.error || "Failed to update category");
        }
      } else {
        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            image,
            displayOrder: Number(displayOrder) || categories.length + 1,
            showOnHomepage,
          }),
        });
        const data = (await res.json()) as { category?: CategoryRow; error?: string };
        if (res.ok && data.category) {
          setCategories((prev) => [
            ...prev,
            { ...data.category!, _count: { products: 0 } },
          ]);
          resetForm();
        } else {
          alert(data.error || "Failed to create category");
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: CategoryRow) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: !c.isActive } : c))
      );
    }
  };

  const toggleHomepage = async (cat: CategoryRow) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showOnHomepage: !cat.showOnHomepage }),
    });
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...c, showOnHomepage: !c.showOnHomepage } : c
        )
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) resetForm();
    } else {
      const data = (await res.json()) as { error?: string };
      alert(data.error || "Cannot delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Category Management
        </h1>
        <p className="text-xs text-[#525866] mt-1">
          Create, edit, upload imagery, and control homepage category visibility.
        </p>
      </div>

      {initialError && (
        <div
          role="alert"
          className="border border-[#9E1B24] bg-[#FFF5F6] px-4 py-3 text-xs text-[#9E1B24]"
        >
          {initialError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border border-[#DCE1EA] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase font-bold">
            {editingId ? "Edit Category" : "New Category"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-[10px] uppercase text-[#525866] underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="CUBAN WEAR"
              className="w-full border border-[#DCE1EA] px-3 py-2 text-xs uppercase"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
              className="w-full border border-[#DCE1EA] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Category Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-xs"
              />
              <label className="border border-[#DCE1EA] px-3 py-2 font-mono text-[10px] uppercase cursor-pointer hover:bg-[#F2F4F8] shrink-0">
                {uploading ? "..." : "Upload"}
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
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Display Order
            </label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 font-mono text-xs uppercase">
            <input
              type="checkbox"
              checked={showOnHomepage}
              onChange={(e) => setShowOnHomepage(e.target.checked)}
            />
            <span>Show on Homepage</span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#181A1F] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Category"
              : "+ Add Category"}
          </button>
        </div>
      </form>

      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">Category</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Order</th>
              <th className="p-4">Products</th>
              <th className="p-4">Homepage</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-4 flex items-center gap-3">
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-10 w-10 object-cover border border-[#DCE1EA]"
                    />
                  )}
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-[11px] text-[#525866]">
                      {cat.description || "—"}
                    </p>
                  </div>
                </td>
                <td className="p-4 font-mono text-[#525866]">{cat.slug}</td>
                <td className="p-4 font-mono">{cat.displayOrder}</td>
                <td className="p-4 font-mono">{cat._count?.products ?? 0}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleHomepage(cat)}
                    className={`font-mono text-[10px] uppercase px-2 py-1 border ${
                      cat.showOnHomepage
                        ? "border-[#181A1F] bg-[#F2F4F8] text-[#181A1F]"
                        : "border-[#DCE1EA] text-[#525866]"
                    }`}
                  >
                    {cat.showOnHomepage ? "Visible" : "Hidden"}
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className={`font-mono text-[10px] uppercase px-2 py-1 ${
                      cat.isActive
                        ? "bg-[#181A1F] text-white"
                        : "bg-[#F2F4F8] text-[#525866]"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="p-4 text-right space-x-3">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="font-mono text-[10px] uppercase text-[#181A1F] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="font-mono text-[10px] uppercase text-[#9E1B24] hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
