import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AnalyticsView } from "@/components/admin/AnalyticsView";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const [orders, rawProducts] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      include: { variations: { select: { stock: true } } },
    }),
  ]);

  const products = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    totalStock: p.variations.reduce((s, v) => s + v.stock, 0),
  }));

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <AnalyticsView orders={orders} products={products} />
    </AdminShell>
  );
}
