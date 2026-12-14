import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActiveCategories, getPublishedProducts } from "@/lib/store-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { CubanWearGuideSection } from "@/components/CubanWearGuideSection";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getActiveCategories();
  const category = categories.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase()
  );

  if (!category) {
    return { title: "Category Not Found" };
  }

  const description =
    category.description ||
    `Shop ${category.name} from KANTO LUXURY WEARS. Limited-run architectural silhouettes in red, black, and white.`;

  return {
    title: `${category.name} Collection`,
    description,
    alternates: {
      canonical: `/category/${category.slug}`,
    },
    openGraph: {
      title: `${category.name} Collection | KANTO WEARS`,
      description,
      url: `/category/${category.slug}`,
      type: "website",
      ...(category.image ? { images: [{ url: category.image, alt: category.name }] } : {}),
    },
  };
}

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

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: category.name, path: `/category/${category.slug}` },
  ]);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} — KANTO LUXURY WEARS`,
    description: category.description || undefined,
    url: absoluteUrl(`/category/${category.slug}`),
  };

  const isCubanWear =
    category.slug.toLowerCase() === "cuban-wear" ||
    category.name.toUpperCase().includes("CUBAN");

  return (
    <>
      <JsonLd data={[breadcrumbSchema, collectionSchema]} />
      <ShopCatalogClient
        initialProducts={products}
        categories={categories}
        initialCategorySlug={category.slug}
        pageTitle={category.name}
        pageSubtitle={
          category.description ||
          `Explore KANTO LUXURY WEARS ${category.name.toLowerCase()} silhouettes.`
        }
        afterGridContent={isCubanWear ? <CubanWearGuideSection /> : undefined}
      />
    </>
  );
}
