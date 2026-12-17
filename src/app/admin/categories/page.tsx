import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { canAccessPage, requireAdminPage } from "@/lib/admin-page";
import { ensureCoreCategories } from "@/lib/categories";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = await requireAdminPage();

  if (!canAccessPage(admin, { permission: "manage_categories" })) {
    return (
      <AdminShell
        adminName={admin.name}
        adminEmail={admin.email}
        adminRole={admin.role}
        adminPermissions={admin.permissions}
      >
        <AccessDenied />
      </AdminShell>
    );
  }

  let categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    displayOrder: number;
    isActive: boolean;
    showOnHomepage: boolean;
    _count: { products: number };
  }> = [];
  let loadError: string | null = null;

  try {
    await ensureCoreCategories();
    categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
        displayOrder: true,
        isActive: true,
        showOnHomepage: true,
        _count: { select: { products: true } },
      },
    });
  } catch (err) {
    console.error("[AdminCategoriesPage] Failed to load categories:", err);
    loadError =
      "Unable to load categories from the database. Please refresh or check your database connection.";
  }

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
      adminPermissions={admin.permissions}
    >
      <CategoriesManager
        initialCategories={categories}
        initialError={loadError}
      />
    </AdminShell>
  );
}
