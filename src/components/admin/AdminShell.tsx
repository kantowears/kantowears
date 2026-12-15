"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Boxes,
  CreditCard,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import {
  AdminPermission,
  hasPermission,
  isAdminRole,
  normalizeRole,
} from "@/lib/rbac";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: AdminPermission;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, permission: "view_dashboard" },
  { href: "/admin/products", label: "Products", icon: Package, permission: "view_products" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, permission: "manage_categories" },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, permission: "manage_inventory" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, permission: "manage_orders" },
  { href: "/admin/bus-parks", label: "Bus Parks", icon: MapPin, permission: "view_bus_parks" },
  { href: "/admin/invoices", label: "Invoices", icon: FileText, permission: "manage_invoices" },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, permission: "manage_orders" },
  { href: "/admin/customers", label: "Customers", icon: Users, permission: "view_customers" },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon, permission: "manage_banners" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, permission: "view_analytics" },
  { href: "/admin/financials", label: "Investor Report", icon: BarChart3, permission: "view_analytics" },
  { href: "/admin/accounting", label: "Costs & Ledger", icon: Boxes, permission: "manage_accounting" },
  { href: "/admin/staff", label: "Staff & Access", icon: ShieldCheck, adminOnly: true },
  { href: "/admin/activity", label: "Activity Logs", icon: Activity, adminOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
];

export function AdminShell({
  adminName,
  adminEmail,
  adminRole = "ADMIN",
  adminPermissions,
  children,
}: {
  adminName: string;
  adminEmail: string;
  adminRole?: string;
  adminPermissions?: AdminPermission[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const normalizedRole = normalizeRole(adminRole);
  const userCtx = { role: normalizedRole, permissions: adminPermissions };

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly) return isAdminRole(normalizedRole);
    if (item.permission) return hasPermission(userCtx, item.permission);
    return true;
  });

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F2F4F8] text-[#181A1F]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#181A1F] text-white border-r border-[#27272A]">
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
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] border border-[#27272A] px-1.5 py-0.5">
              {normalizedRole}
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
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
                    ? "bg-[#9E1B24] text-white font-semibold"
                    : "text-[#A1A1AA] hover:bg-[#22252C] hover:text-white"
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
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold truncate">{adminName}</p>
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 border border-[#27272A] text-[#A1A1AA]">
                {normalizedRole}
              </span>
            </div>
            <p className="font-mono text-[10px] text-[#71717A] truncate mt-0.5">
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
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] hover:text-white"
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
        <header className="lg:hidden h-14 bg-[#181A1F] text-white px-4 flex items-center justify-between border-b border-[#27272A]">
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
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E1B24] border border-[#27272A] px-1.5 py-0.5">
              {normalizedRole}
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
          <div className="lg:hidden bg-[#181A1F] text-white border-b border-[#27272A] px-3 py-3 space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 font-mono text-xs uppercase ${
                    active ? "bg-[#9E1B24] text-white" : "text-[#A1A1AA]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 font-mono text-xs uppercase text-[#9E1B24]"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
