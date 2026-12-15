"use client";

import React, { useMemo, useState } from "react";
import { formatAdminNgn, ngnToUsd, usdToNgn } from "@/lib/currency";

export interface AdminBusParkRow {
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
  isActive: boolean;
  isApproved: boolean;
  _count?: { orders: number };
}

interface BusParkFormState {
  name: string;
  state: string;
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  contactInfo: string;
  pickupInstructions: string;
  transportChargeNgn: string;
  isActive: boolean;
  isApproved: boolean;
}

const EMPTY_FORM: BusParkFormState = {
  name: "",
  state: "",
  city: "",
  address: "",
  latitude: "6.5244",
  longitude: "3.3792",
  contactInfo: "",
  pickupInstructions: "",
  transportChargeNgn: "8000",
  isActive: true,
  isApproved: true,
};

export function BusParksManager({
  initialBusParks,
  canManage,
}: {
  initialBusParks: AdminBusParkRow[];
  canManage: boolean;
}) {
  const [busParks, setBusParks] = useState<AdminBusParkRow[]>(initialBusParks);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<BusParkFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const states = useMemo(
    () =>
      Array.from(new Set(busParks.map((p) => p.state))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [busParks]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return busParks.filter((p) => {
      if (stateFilter !== "ALL" && p.state !== stateFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
      );
    });
  }, [busParks, search, stateFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (park: AdminBusParkRow) => {
    setEditingId(park.id);
    setForm({
      name: park.name,
      state: park.state,
      city: park.city,
      address: park.address,
      latitude: String(park.latitude),
      longitude: String(park.longitude),
      contactInfo: park.contactInfo || "",
      pickupInstructions: park.pickupInstructions,
      transportChargeNgn: String(usdToNgn(park.transportCharge)),
      isActive: park.isActive,
      isApproved: park.isApproved,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;

    setSaving(true);
    setError(null);

    try {
      const payload = {
        name: form.name,
        state: form.state,
        city: form.city,
        address: form.address,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        contactInfo: form.contactInfo || null,
        pickupInstructions: form.pickupInstructions,
        transportCharge: ngnToUsd(Number(form.transportChargeNgn) || 0),
        isActive: form.isActive,
        isApproved: form.isApproved,
      };

      const url = editingId
        ? `/api/admin/bus-parks/${editingId}`
        : "/api/admin/bus-parks";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        busPark?: AdminBusParkRow;
        error?: string;
      };

      if (!res.ok || !data.busPark) {
        setError(data.error || "Failed to save bus park.");
        return;
      }

      if (editingId) {
        setBusParks((prev) =>
          prev.map((p) => (p.id === editingId ? data.busPark! : p))
        );
      } else {
        setBusParks((prev) => [data.busPark!, ...prev]);
      }

      setShowForm(false);
      setEditingId(null);
    } catch {
      setError("Network error while saving bus park.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (park: AdminBusParkRow) => {
    if (!canManage) return;
    const res = await fetch(`/api/admin/bus-parks/${park.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !park.isActive }),
    });
    const data = (await res.json()) as {
      busPark?: AdminBusParkRow;
      error?: string;
    };
    if (res.ok && data.busPark) {
      setBusParks((prev) =>
        prev.map((p) => (p.id === park.id ? data.busPark! : p))
      );
    } else {
      alert(data.error || "Failed to update status.");
    }
  };

  const handleDelete = async (park: AdminBusParkRow) => {
    if (!canManage) return;
    if (!confirm(`Delete bus park "${park.name}"?`)) return;

    const res = await fetch(`/api/admin/bus-parks/${park.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { deleted?: boolean; error?: string };
    if (res.ok && data.deleted) {
      setBusParks((prev) => prev.filter((p) => p.id !== park.id));
    } else {
      alert(data.error || "Unable to delete bus park.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Bus Park Management
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Manage approved pickup bus parks, geolocation coordinates, transport charges, and collection instructions.
          </p>
          {!canManage && (
            <p className="mt-2 font-mono text-[11px] text-[#9E1B24]">
              Read-only access: your role allows viewing bus parks, but management requires &quot;Manage Bus Parks&quot; permission.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search park, city, state..."
            className="border border-[#DCE1EA] bg-white px-3 py-2 text-xs"
          />
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase"
          >
            <option value="ALL">All States</option>
            {states.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {canManage && (
            <button
              type="button"
              onClick={openCreate}
              className="bg-[#181A1F] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors"
            >
              + Add Bus Park
            </button>
          )}
        </div>
      </div>

      {showForm && canManage && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#181A1F] p-6 w-full max-w-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-[#DCE1EA] pb-3">
              <h2 className="font-display text-xl font-bold uppercase">
                {editingId ? "Edit Bus Park" : "Add New Bus Park"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="font-mono text-xs uppercase text-[#525866] hover:text-[#181A1F]"
              >
                Close ✕
              </button>
            </div>

            {error && (
              <div className="border border-[#9E1B24] bg-[#9E1B24]/5 p-3 font-mono text-xs text-[#9E1B24]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Bus Park Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. GIGM Terminal Lekki Phase 1"
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Lagos"
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  City / Town *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Lekki"
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Full Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Plot 4, Admiralty Road, Lekki Phase 1, Lagos"
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  className="w-full border border-[#DCE1EA] px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  className="w-full border border-[#DCE1EA] px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Transport Charge (NGN ₦) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  required
                  value={form.transportChargeNgn}
                  onChange={(e) =>
                    setForm({ ...form, transportChargeNgn: e.target.value })
                  }
                  className="w-full border border-[#DCE1EA] px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Contact Information
                </label>
                <input
                  type="text"
                  value={form.contactInfo}
                  onChange={(e) =>
                    setForm({ ...form, contactInfo: e.target.value })
                  }
                  placeholder="+234 800 000 0000"
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                  Pickup &amp; Collection Instructions *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.pickupInstructions}
                  onChange={(e) =>
                    setForm({ ...form, pickupInstructions: e.target.value })
                  }
                  placeholder="Present your Order Reference and valid government ID at the dispatch desk."
                  className="w-full border border-[#DCE1EA] px-3 py-2"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                <span className="font-mono uppercase text-[11px]">
                  Active Location
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isApproved}
                  onChange={(e) =>
                    setForm({ ...form, isApproved: e.target.checked })
                  }
                />
                <span className="font-mono uppercase text-[11px]">
                  Admin Approved
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#DCE1EA]">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-[#DCE1EA] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#181A1F] px-5 py-2 font-mono text-xs uppercase text-white hover:bg-[#9E1B24] disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Bus Park"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">Bus Park</th>
              <th className="p-4">State / City</th>
              <th className="p-4">Coordinates</th>
              <th className="p-4">Transport Charge</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Status</th>
              {canManage && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={canManage ? 7 : 6}
                  className="p-8 text-center font-mono text-xs text-[#525866]"
                >
                  No bus parks found.
                </td>
              </tr>
            ) : (
              filtered.map((park) => (
                <tr key={park.id} className="hover:bg-[#F2F4F8]/60">
                  <td className="p-4">
                    <p className="font-semibold">{park.name}</p>
                    <p className="text-[#525866] text-[11px]">{park.address}</p>
                    {park.contactInfo && (
                      <p className="font-mono text-[10px] text-[#71717A] mt-0.5">
                        {park.contactInfo}
                      </p>
                    )}
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{park.state}</p>
                    <p className="text-[#525866]">{park.city}</p>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-[#525866]">
                    {park.latitude.toFixed(4)}, {park.longitude.toFixed(4)}
                  </td>
                  <td className="p-4 font-mono font-semibold">
                    {formatAdminNgn(park.transportCharge)}
                  </td>
                  <td className="p-4 font-mono">
                    {park._count?.orders ?? 0}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 font-mono text-[10px] uppercase ${
                        park.isActive && park.isApproved
                          ? "bg-[#181A1F] text-white"
                          : "bg-[#DCE1EA] text-[#525866]"
                      }`}
                    >
                      {park.isActive && park.isApproved ? "Active" : "Inactive"}
                    </span>
                  </td>
                  {canManage && (
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(park)}
                        className="border border-[#DCE1EA] px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#181A1F]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(park)}
                        className="border border-[#DCE1EA] px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#181A1F]"
                      >
                        {park.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(park)}
                        className="border border-[#9E1B24]/40 px-2.5 py-1 font-mono text-[10px] uppercase text-[#9E1B24] hover:bg-[#9E1B24] hover:text-white"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
