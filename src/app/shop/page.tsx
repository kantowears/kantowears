import { getActiveCategories, getPublishedProducts } from "@/lib/store-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getActiveCategories(),
  ]);

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      initialCategorySlug={sp.category || "all"}
      initialQuery={sp.q || ""}
    />
  );
}
