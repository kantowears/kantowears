export const PERMISSION_DEFINITIONS = [
  {
    key: "view_dashboard",
    label: "View Dashboard",
    description: "Access main overview KPIs and operational summaries",
    adminOnly: false,
  },
  {
    key: "view_products",
    label: "View Products",
    description: "View product catalog and pricing details",
    adminOnly: false,
  },
  {
    key: "manage_products",
    label: "Manage Products",
    description: "Create, edit, publish/unpublish, and delete products & images",
    adminOnly: false,
  },
  {
    key: "manage_categories",
    label: "Manage Categories",
    description: "Create, edit, reorder, and toggle product categories",
    adminOnly: false,
  },
  {
    key: "manage_inventory",
    label: "Manage Inventory",
    description: "Add, reduce, and correct variation stock quantities",
    adminOnly: false,
  },
  {
    key: "manage_orders",
    label: "Manage Orders",
    description: "View orders and update fulfillment statuses",
    adminOnly: false,
  },
  {
    key: "view_bus_parks",
    label: "View Bus Parks",
    description: "View registered bus park pickup locations",
    adminOnly: false,
  },
  {
    key: "manage_bus_parks",
    label: "Manage Bus Parks",
    description: "Create, edit, activate/deactivate, and delete bus parks",
    adminOnly: false,
  },
  {
    key: "manage_invoices",
    label: "Manage Invoices",
    description: "Generate, view, print, download, and attach order invoices",
    adminOnly: false,
  },
  {
    key: "manage_accounting",
    label: "Accounting & Costs",
    description: "Record production costs, expenses, settlements, and ledger entries",
    adminOnly: false,
  },
  {
    key: "view_customers",
    label: "View Customers",
    description: "Access guest customer records and order history",
    adminOnly: false,
  },
  {
    key: "manage_banners",
    label: "Manage Banners",
    description: "Create, edit, reorder, and delete promotional banners",
    adminOnly: false,
  },
  {
    key: "view_analytics",
    label: "View Analytics",
    description: "Access revenue reports, best sellers, and inventory valuation",
    adminOnly: false,
  },
  {
    key: "manage_settings",
    label: "Store Settings",
    description: "Modify store config, delivery fees, and stock thresholds",
    adminOnly: true,
  },
  {
    key: "manage_staff",
    label: "Staff & Permissions",
    description: "Create staff accounts and assign permissions",
    adminOnly: true,
  },
  {
    key: "view_activity_logs",
    label: "Activity Logs",
    description: "Inspect administrative audit trail and security logs",
    adminOnly: true,
  },
] as const;

export type AdminPermission = (typeof PERMISSION_DEFINITIONS)[number]["key"];

export const ALL_PERMISSIONS: AdminPermission[] = PERMISSION_DEFINITIONS.map(
  (p) => p.key
);

export const STAFF_ASSIGNABLE_PERMISSIONS: AdminPermission[] =
  PERMISSION_DEFINITIONS.filter((p) => !p.adminOnly).map((p) => p.key);

export const DEFAULT_STAFF_PERMISSIONS: AdminPermission[] = [
  "view_dashboard",
  "view_products",
  "manage_products",
  "manage_inventory",
  "manage_orders",
  "view_bus_parks",
  "view_customers",
];

export function isAdminRole(role: string | undefined | null): boolean {
  if (!role) return false;
  const normalized = role.trim().toUpperCase();
  return normalized === "ADMIN" || normalized === "SUPER_ADMIN";
}

export function normalizeRole(role: string | undefined | null): "ADMIN" | "STAFF" {
  return isAdminRole(role) ? "ADMIN" : "STAFF";
}

export function parsePermissions(raw: string | string[] | null | undefined): AdminPermission[] {
  if (Array.isArray(raw)) {
    return raw.filter((p): p is AdminPermission =>
      ALL_PERMISSIONS.includes(p as AdminPermission)
    );
  }
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p): p is AdminPermission =>
      ALL_PERMISSIONS.includes(p as AdminPermission)
    );
  } catch {
    return [];
  }
}

export function sanitizeStaffPermissions(
  permissions: string[] | undefined | null
): AdminPermission[] {
  if (!Array.isArray(permissions)) return [...DEFAULT_STAFF_PERMISSIONS];
  const valid = permissions.filter((p): p is AdminPermission =>
    STAFF_ASSIGNABLE_PERMISSIONS.includes(p as AdminPermission)
  );
  return Array.from(new Set(valid));
}

export function hasPermission(
  user: { role?: string | null; permissions?: string[] | string | null } | null | undefined,
  permission: AdminPermission
): boolean {
  if (!user) return false;
  if (isAdminRole(user.role)) return true;
  const def = PERMISSION_DEFINITIONS.find((p) => p.key === permission);
  if (def?.adminOnly) return false;
  const perms = parsePermissions(user.permissions);
  if (permission === "view_products" && perms.includes("manage_products")) {
    return true;
  }
  if (permission === "view_bus_parks" && perms.includes("manage_bus_parks")) {
    return true;
  }
  return perms.includes(permission);
}

export function hasAnyPermission(
  user: { role?: string | null; permissions?: string[] | string | null } | null | undefined,
  permissions: AdminPermission[]
): boolean {
  return permissions.some((perm) => hasPermission(user, perm));
}
