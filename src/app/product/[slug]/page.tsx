import { notFound } from "next/navigation";
import {
  getActiveCategories,
  getPublishedProductBySlug,
  getPublishedProducts,
} from "@/lib/store-data";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, categories] = await Promise.all([
    getPublishedProductBySlug(slug),
    getPublishedProducts(),
    getActiveCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return (
    <ProductDetailClient
      product={product}
      related={related}
      categories={categories}
    />
  );
}
