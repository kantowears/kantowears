"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  CreditCard,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F5F5F6] text-[#0B0B0C]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#0B0B0C] text-white border-r border-[#27272A]">
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#27272A]">
          <Link
            href="/admin"
            className="flex items-center gap-2.5"
            aria-label="KANTO Admin Home"
          >
            <img
              src="/images/kanto-logo.png"
              alt="KANTO Fashion House"
              className="h-6 w-auto"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D90429] border border-[#27272A] px-1.5 py-0.5">
              ADMIN
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "bg-[#D90429] text-white font-semibold"
                    : "text-[#A1A1AA] hover:bg-[#161618] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#27272A] p-4 space-y-3">
          <div className="text-xs">
            <p className="font-semibold truncate">{adminName}</p>
            <p className="font-mono text-[10px] text-[#71717A] truncate">
              {adminEmail}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href="/"
              target="_blank"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-white"
            >
              Storefront ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D90429] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Bar */}
        <header className="lg:hidden h-14 bg-[#0B0B0C] text-white px-4 flex items-center justify-between border-b border-[#27272A]">
          <Link
            href="/admin"
            className="flex items-center gap-2.5"
            aria-label="KANTO Admin Home"
          >
            <img
              src="/images/kanto-logo.png"
              alt="KANTO Fashion House"
              className="h-6 w-auto"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D90429] border border-[#27272A] px-1.5 py-0.5">
              ADMIN
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 text-white"
            aria-label="Toggle admin menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="lg:hidden bg-[#0B0B0C] text-white border-b border-[#27272A] px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] ${
                    active ? "bg-[#D90429] text-white" : "text-[#A1A1AA]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 w-full text-left px-3 py-2 font-mono text-xs uppercase text-[#D90429]"
            >
              Logout
            </button>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
