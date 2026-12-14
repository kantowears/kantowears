import { notFound } from "next/navigation";
import { getActiveCategories, getPublishedProducts } from "@/lib/store-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getActiveCategories(),
  ]);

  const category = categories.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase()
  );

  if (!category) {
    notFound();
  }

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      initialCategorySlug={category.slug}
      pageTitle={category.name}
      pageSubtitle={
        category.description ||
        `Explore KANTO LUXURY WEARS ${category.name.toLowerCase()} silhouettes.`
      }
    />
  );
}
