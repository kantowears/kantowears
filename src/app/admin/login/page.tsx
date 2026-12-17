"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#181A1F] text-white flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md border border-[#27272A] bg-[#22252C] p-8 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#9E1B24]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
              ADMIN CONTROL CENTRE
            </span>
          </div>
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-white"
          >
            Storefront →
          </Link>
        </div>

        <h1 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.06em]">
          KANTO LUXURY WEARS
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Sign in to manage products, inventory, orders, and analytics.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="border border-[#9E1B24] bg-[#9E1B24]/10 p-3 font-mono text-xs text-[#9E1B24]">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kantoluxuryfashion.shop"
              className="w-full border border-[#27272A] bg-[#181A1F] px-3.5 py-2.5 text-sm text-white focus:border-[#9E1B24] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full border border-[#27272A] bg-[#181A1F] px-3.5 py-2.5 pr-10 text-sm text-white focus:border-[#9E1B24] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#A1A1AA] hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#9E1B24] py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#7D141C] transition-colors disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Sign In to Dashboard →"}
          </button>
        </form>
      </div>
    </div>
  );
}
