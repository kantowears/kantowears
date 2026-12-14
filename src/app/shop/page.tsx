import type { Metadata } from "next";
import { getActiveCategories, getPublishedProducts } from "@/lib/store-data";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Drops",
  description:
    "Browse the full KANTO LUXURY WEARS catalog — vintage shirting, Cuban wear, tailored trousers, and limited-run architectural outerwear.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "Shop All Drops | KANTO WEARS",
    description:
      "Browse the full KANTO LUXURY WEARS catalog of architectural menswear and urban vintage pieces.",
    url: "/shop",
    type: "website",
  },
};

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

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
  ]);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Shop All Drops — KANTO LUXURY WEARS",
    url: absoluteUrl("/shop"),
    numberOfItems: products.length,
  };

  return (
    <>
      <JsonLd data={[breadcrumbSchema, collectionSchema]} />
      <ShopCatalogClient
        initialProducts={products}
        categories={categories}
        initialCategorySlug={sp.category || "all"}
        initialQuery={sp.q || ""}
      />
    </>
  );
}
