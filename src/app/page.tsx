import type { Metadata } from "next";
import {
  getActiveBanners,
  getActiveCategories,
  getPublishedProducts,
} from "@/lib/store-data";
import { StorefrontClient } from "@/components/StorefrontClient";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "KANTO WEARS — Crimson Monolith | Architectural Luxury Streetwear",
  description:
    "Explore KANTO LUXURY WEARS: limited-run outerwear, Cuban wear, heavyweight vintage shirting, and tailored trousers cut in red, black, and white.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [products, categories, allBanners] = await Promise.all([
    getPublishedProducts(),
    getActiveCategories(),
    getActiveBanners(),
  ]);

  const heroBanners = allBanners.filter((b) => b.placement === "HERO");
  const midBanner = allBanners.find((b) => b.placement === "MID_PAGE") ?? null;

  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "KANTO LUXURY WEARS Collection",
    itemListElement: products.slice(0, 12).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/product/${product.slug}`),
      name: product.name,
    })),
  };

  return (
    <>
      <JsonLd data={catalogSchema} />
      <StorefrontClient
        products={products}
        categories={categories}
        heroBanners={heroBanners}
        midBanner={midBanner}
      />
    </>
  );
}
