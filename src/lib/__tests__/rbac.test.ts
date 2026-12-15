import { describe, expect, it } from "vitest";
import {
  DEFAULT_STAFF_PERMISSIONS,
  hasPermission,
  isAdminRole,
  normalizeRole,
  sanitizeStaffPermissions,
} from "../rbac";

describe("RBAC and permissions", () => {
  it("normalizes ADMIN and SUPER_ADMIN to ADMIN", () => {
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("SUPER_ADMIN")).toBe(true);
    expect(normalizeRole("SUPER_ADMIN")).toBe("ADMIN");
    expect(normalizeRole("STAFF")).toBe("STAFF");
    expect(isAdminRole("STAFF")).toBe(false);
  });

  it("grants ADMIN all permissions including admin-only controls", () => {
    const admin = { role: "ADMIN", permissions: [] };
    expect(hasPermission(admin, "manage_staff")).toBe(true);
    expect(hasPermission(admin, "manage_settings")).toBe(true);
    expect(hasPermission(admin, "view_activity_logs")).toBe(true);
    expect(hasPermission(admin, "manage_products")).toBe(true);
  });

  it("blocks STAFF from admin-only permissions even if manually supplied", () => {
    const staff = {
      role: "STAFF",
      permissions: [
        "manage_products",
        "manage_staff",
        "manage_settings",
        "view_activity_logs",
      ],
    };
    expect(hasPermission(staff, "manage_products")).toBe(true);
    expect(hasPermission(staff, "view_products")).toBe(true);
    expect(hasPermission(staff, "manage_staff")).toBe(false);
    expect(hasPermission(staff, "manage_settings")).toBe(false);
    expect(hasPermission(staff, "view_activity_logs")).toBe(false);
  });

  it("sanitizes staff permissions to remove admin-only keys", () => {
    const sanitized = sanitizeStaffPermissions([
      "manage_orders",
      "manage_staff",
      "manage_settings",
      "invalid_perm",
    ]);
    expect(sanitized).toEqual(["manage_orders"]);
    expect(DEFAULT_STAFF_PERMISSIONS).toContain("manage_inventory");
    expect(DEFAULT_STAFF_PERMISSIONS).toContain("view_bus_parks");
  });

  it("allows staff with view_bus_parks to view but not manage unless granted manage_bus_parks", () => {
    const viewOnlyStaff = { role: "STAFF", permissions: ["view_bus_parks"] };
    expect(hasPermission(viewOnlyStaff, "view_bus_parks")).toBe(true);
    expect(hasPermission(viewOnlyStaff, "manage_bus_parks")).toBe(false);

    const managerStaff = {
      role: "STAFF",
      permissions: ["manage_bus_parks", "manage_invoices"],
    };
    expect(hasPermission(managerStaff, "view_bus_parks")).toBe(true);
    expect(hasPermission(managerStaff, "manage_bus_parks")).toBe(true);
    expect(hasPermission(managerStaff, "manage_invoices")).toBe(true);
  });
});
