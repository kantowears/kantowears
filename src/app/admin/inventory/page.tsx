import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { InventoryManager } from "@/components/admin/InventoryManager";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const variations = await prisma.productVariation.findMany({
    include: { product: { select: { name: true, sku: true } } },
    orderBy: [{ stock: "asc" }, { sku: "asc" }],
  });

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <InventoryManager initialVariations={variations} />
    </AdminShell>
  );
}
