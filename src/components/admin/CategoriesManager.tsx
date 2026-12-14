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
  _count?: { products: number };
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/product-trench.jpg");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          image,
          displayOrder: categories.length + 1,
        }),
      });
      const data = (await res.json()) as { category?: CategoryRow; error?: string };
      if (res.ok && data.category) {
        setCategories((prev) => [...prev, { ...data.category!, _count: { products: 0 } }]);
        setName("");
        setDescription("");
      } else {
        alert(data.error || "Failed to create category");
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

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } else {
      const data = (await res.json()) as { error?: string };
      alert(data.error || "Cannot delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E5E7] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Category Management
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Create and organize dynamic storefront categories.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="border border-[#E5E5E7] bg-white p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="FOOTWEAR"
            className="w-full border border-[#E5E5E7] px-3 py-2 text-xs uppercase"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="w-full border border-[#E5E5E7] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#52525B] mb-1">
            Cover Image URL
          </label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full border border-[#E5E5E7] px-3 py-2 font-mono text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429]"
        >
          {saving ? "Adding..." : "+ Add Category"}
        </button>
      </form>

      <div className="border border-[#E5E5E7] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5E7] bg-[#F5F5F6] font-mono text-[10px] uppercase text-[#52525B]">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Products</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E7]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-4 font-semibold">{cat.name}</td>
                <td className="p-4 font-mono text-[#52525B]">/{cat.slug}</td>
                <td className="p-4 font-mono">{cat._count?.products ?? 0}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                      cat.isActive
                        ? "bg-[#0B0B0C] text-white"
                        : "bg-[#E5E5E7] text-[#52525B]"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="p-4 text-right font-mono text-[11px] uppercase">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="text-[#D90429] hover:underline"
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
