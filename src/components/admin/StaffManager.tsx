"use client";

import React, { useState } from "react";
import {
  AdminPermission,
  DEFAULT_STAFF_PERMISSIONS,
  PERMISSION_DEFINITIONS,
} from "@/lib/rbac";

export interface StaffUserRow {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "STAFF";
  permissions: AdminPermission[];
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const ASSIGNABLE_DEFS = PERMISSION_DEFINITIONS.filter((p) => !p.adminOnly);

export function StaffManager({
  initialUsers,
  currentUserId,
}: {
  initialUsers: StaffUserRow[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState<StaffUserRow[]>(initialUsers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    DEFAULT_STAFF_PERMISSIONS
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("STAFF");
    setPermissions(DEFAULT_STAFF_PERMISSIONS);
    setError(null);
  };

  const startEdit = (u: StaffUserRow) => {
    setEditingId(u.id);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setRole(u.role);
    setPermissions(u.permissions);
    setError(null);
  };

  const togglePerm = (key: AdminPermission) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (editingId) {
        const res = await fetch(`/api/admin/staff/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            role,
            permissions,
            password: password.trim() || undefined,
          }),
        });
        const data = (await res.json()) as {
          user?: StaffUserRow;
          error?: string;
        };
        if (!res.ok || !data.user) {
          setError(data.error || "Failed to update account");
          return;
        }
        setUsers((prev) =>
          prev.map((u) => (u.id === editingId ? data.user! : u))
        );
        resetForm();
      } else {
        const res = await fetch("/api/admin/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            role,
            permissions,
          }),
        });
        const data = (await res.json()) as {
          user?: StaffUserRow;
          error?: string;
        };
        if (!res.ok || !data.user) {
          setError(data.error || "Failed to create account");
          return;
        }
        setUsers((prev) => [data.user!, ...prev]);
        resetForm();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: StaffUserRow) => {
    const res = await fetch(`/api/admin/staff/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    const data = (await res.json()) as { user?: StaffUserRow; error?: string };
    if (res.ok && data.user) {
      setUsers((prev) => prev.map((x) => (x.id === u.id ? data.user! : x)));
    } else if (data.error) {
      alert(data.error);
    }
  };

  const handleDelete = async (u: StaffUserRow) => {
    if (!confirm(`Delete account for ${u.email}?`)) return;
    const res = await fetch(`/api/admin/staff/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      if (editingId === u.id) resetForm();
    } else {
      const data = (await res.json()) as { error?: string };
      alert(data.error || "Failed to delete account");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Staff &amp; Permissions
        </h1>
        <p className="text-xs text-[#525866] mt-1">
          Create staff accounts, assign granular module permissions, and enforce server-side access control.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-[#DCE1EA] bg-white p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase font-bold">
            {editingId ? "Edit Account & Permissions" : "Create Staff Account"}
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

        {error && (
          <div className="border border-[#9E1B24] bg-[#9E1B24]/5 p-3 text-xs text-[#9E1B24]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina Bello"
              className="w-full border border-[#DCE1EA] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Email *
            </label>
            <input
              type="email"
              required
              disabled={Boolean(editingId)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@kantoluxuryfashion.shop"
              className="w-full border border-[#DCE1EA] px-3 py-2 text-xs disabled:bg-[#F2F4F8]"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              {editingId ? "Reset Password (Optional)" : "Password (min 8 chars) *"}
            </label>
            <input
              type="password"
              required={!editingId}
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-[#DCE1EA] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "STAFF" | "ADMIN")}
              className="w-full border border-[#DCE1EA] px-3 py-2 font-mono text-xs"
            >
              <option value="STAFF">STAFF (Restricted)</option>
              <option value="ADMIN">ADMIN (Full Access)</option>
            </select>
          </div>
        </div>

        {role === "STAFF" && (
          <div className="space-y-2 pt-2 border-t border-[#DCE1EA]">
            <p className="font-mono text-[10px] uppercase text-[#525866]">
              Staff Permissions (Administrator settings, staff management &amp; security logs are always blocked for Staff)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ASSIGNABLE_DEFS.map((perm) => (
                <label
                  key={perm.key}
                  className="flex items-start gap-2.5 border border-[#DCE1EA] p-3 text-xs cursor-pointer hover:bg-[#F2F4F8]/50"
                >
                  <input
                    type="checkbox"
                    checked={permissions.includes(perm.key)}
                    onChange={() => togglePerm(perm.key)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="font-semibold">{perm.label}</p>
                    <p className="text-[11px] text-[#525866]">
                      {perm.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-[#181A1F] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : editingId
            ? "Save Account"
            : "+ Create Staff Account"}
        </button>
      </form>

      {/* Accounts Table */}
      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Permissions</th>
              <th className="p-4">Last Login</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-4">
                  <p className="font-semibold">{u.name}</p>
                  <p className="font-mono text-[10px] text-[#525866]">
                    {u.email}
                  </p>
                </td>
                <td className="p-4">
                  <span
                    className={`font-mono text-[10px] uppercase px-2 py-0.5 ${
                      u.role === "ADMIN"
                        ? "bg-[#9E1B24] text-white"
                        : "bg-[#181A1F] text-white"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4 font-mono text-[10px] text-[#525866] max-w-xs">
                  {u.role === "ADMIN"
                    ? "ALL PERMISSIONS"
                    : u.permissions.length > 0
                    ? u.permissions.join(", ")
                    : "None"}
                </td>
                <td className="p-4 font-mono text-[10px] text-[#525866]">
                  {u.lastLoginAt
                    ? new Date(u.lastLoginAt).toLocaleString()
                    : "Never"}
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    disabled={u.id === currentUserId}
                    onClick={() => toggleActive(u)}
                    className={`font-mono text-[10px] uppercase px-2 py-1 ${
                      u.isActive
                        ? "bg-[#181A1F] text-white"
                        : "bg-[#F2F4F8] text-[#525866]"
                    } disabled:opacity-60`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </button>
                </td>
                <td className="p-4 text-right space-x-3">
                  <button
                    type="button"
                    onClick={() => startEdit(u)}
                    className="font-mono text-[10px] uppercase text-[#181A1F] hover:underline"
                  >
                    Edit
                  </button>
                  {u.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => handleDelete(u)}
                      className="font-mono text-[10px] uppercase text-[#9E1B24] hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
