import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsManager } from "@/components/admin/ProductsManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: { select: { id: true, name: true } },
        images: { orderBy: { displayOrder: "asc" } },
        variations: { orderBy: { size: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <ProductsManager initialProducts={products} categories={categories} />
    </AdminShell>
  );
}
