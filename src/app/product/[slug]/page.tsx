import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getActiveCategories,
  getPublishedProductBySlug,
  getPublishedProducts,
} from "@/lib/store-data";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbSchema, buildProductSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const description =
    product.description ||
    `${product.name} (${product.colorway}) by KANTO LUXURY WEARS. Limited-run architectural menswear.`;
  const images =
    product.images.length > 0 ? product.images : [product.image];

  return {
    title: `${product.name} — ${product.colorway}`,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | KANTO WEARS`,
      description,
      url: `/product/${product.slug}`,
      type: "website",
      images: images.map((url) => ({
        url,
        alt: `${product.name} — ${product.colorway}`,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | KANTO WEARS`,
      description,
      images: [images[0]],
    },
  };
}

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

  const categorySlug =
    categories.find(
      (c) => c.name.toLowerCase() === product.category.toLowerCase()
    )?.slug || product.category.toLowerCase().replace(/\s+/g, "-");

  const productSchema = buildProductSchema(product);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: product.category, path: `/category/${categorySlug}` },
    { name: product.name, path: `/product/${product.slug}` },
  ]);

  return (
    <>
      <JsonLd data={[productSchema, breadcrumbSchema]} />
      <ProductDetailClient
        product={product}
        related={related}
        categories={categories}
      />
    </>
  );
}
