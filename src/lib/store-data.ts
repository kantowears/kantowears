import { prisma } from "@/lib/prisma";
import { HERO_SLIDES, PRODUCTS } from "@/data/products";
import type { Product, ProductBadge, SizeOption } from "@/types/store";

export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  productCount: number;
}

export interface StoreBanner {
  id: string;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  destinationUrl: string;
  imageUrl: string;
  placement: string;
  displayOrder: number;
}

export interface StoreProductWithStock extends Product {
  images: string[];
  totalStock: number;
  isBestSeller: boolean;
  isNewArrival: boolean;
  variationStock: Record<string, { id: string; stock: number }>;
}

function mapProductRecord(record: {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description: string;
  details: string;
  price: number;
  discountPrice: number | null;
  badge: string | null;
  colorway: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  category: { name: string; slug: string };
  images: { url: string; isPrimary: boolean; displayOrder: number }[];
  variations: { id: string; size: string; stock: number }[];
}): StoreProductWithStock {
  let parsedDetails: string[] = [];
  try {
    const d = JSON.parse(record.details);
    if (Array.isArray(d)) parsedDetails = d.map(String);
  } catch {
    parsedDetails = [];
  }

  const sortedImages = [...record.images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });

  const primaryImage = sortedImages[0]?.url || "/images/product-trench.jpg";
  const variationStock: Record<string, { id: string; stock: number }> = {};
  const availableSizes: SizeOption[] = [];
  let totalStock = 0;

  for (const v of record.variations) {
    variationStock[v.size] = { id: v.id, stock: v.stock };
    totalStock += v.stock;
    availableSizes.push(v.size as SizeOption);
  }

  const effectivePrice =
    record.discountPrice !== null && record.discountPrice < record.price
      ? record.discountPrice
      : record.price;
  const originalPrice =
    record.discountPrice !== null && record.discountPrice < record.price
      ? record.price
      : undefined;

  return {
    id: record.id,
    slug: record.slug,
    sku: record.sku,
    name: record.name,
    category: record.category.name.toUpperCase() as Product["category"],
    price: effectivePrice,
    originalPrice,
    badge: (record.badge as ProductBadge | null) ?? undefined,
    colorway: record.colorway,
    image: primaryImage,
    images: sortedImages.map((i) => i.url),
    sizes: availableSizes,
    description: record.description,
    details: parsedDetails,
    featured: record.isFeatured,
    isBestSeller: record.isBestSeller,
    isNewArrival: record.isNewArrival,
    totalStock,
    variationStock,
  };
}

function getFallbackProducts(): StoreProductWithStock[] {
  return PRODUCTS.map((p, idx) => ({
    ...p,
    images: [p.image],
    totalStock: 20,
    isBestSeller: idx < 3,
    isNewArrival: idx < 3,
    variationStock: Object.fromEntries(
      p.sizes.map((s) => [s, { id: `${p.id}-${s}`, stock: 5 }])
    ),
  }));
}

export async function getPublishedProducts(filters?: {
  categorySlug?: string;
  query?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  newArrivalsOnly?: boolean;
  bestSellersOnly?: boolean;
  sort?: string;
}): Promise<StoreProductWithStock[]> {
  let mapped: StoreProductWithStock[] = [];
  try {
    const rows = await prisma.product.findMany({
      where: {
        isPublished: true,
        ...(filters?.categorySlug && filters.categorySlug !== "all"
          ? { category: { slug: filters.categorySlug.toLowerCase() } }
          : {}),
        ...(filters?.featuredOnly ? { isFeatured: true } : {}),
        ...(filters?.newArrivalsOnly ? { isNewArrival: true } : {}),
        ...(filters?.bestSellersOnly ? { isBestSeller: true } : {}),
      },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { displayOrder: "asc" } },
        variations: true,
      },
      orderBy: { createdAt: "desc" },
    });

    mapped = rows.map(mapProductRecord);
  } catch (err) {
    console.error("[store-data] getPublishedProducts fallback:", err);
    mapped = getFallbackProducts();
  }

  if (filters?.query?.trim()) {
    const q = filters.query.trim().toLowerCase();
    mapped = mapped.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.colorway.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (filters?.size && filters.size !== "ALL") {
    const s = filters.size.toUpperCase();
    mapped = mapped.filter((p) => (p.variationStock[s]?.stock ?? 0) > 0);
  }

  if (typeof filters?.minPrice === "number") {
    mapped = mapped.filter((p) => p.price >= filters.minPrice!);
  }

  if (typeof filters?.maxPrice === "number") {
    mapped = mapped.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters?.inStockOnly) {
    mapped = mapped.filter((p) => p.totalStock > 0);
  }

  if (filters?.sort === "price-asc") {
    mapped.sort((a, b) => a.price - b.price);
  } else if (filters?.sort === "price-desc") {
    mapped.sort((a, b) => b.price - a.price);
  }

  return mapped;
}

export async function getPublishedProductBySlug(
  slug: string
): Promise<StoreProductWithStock | null> {
  try {
    const row = await prisma.product.findFirst({
      where: { slug, isPublished: true },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { displayOrder: "asc" } },
        variations: true,
      },
    });
    if (!row) return null;
    return mapProductRecord(row);
  } catch (err) {
    console.error("[store-data] getPublishedProductBySlug fallback:", err);
    return getFallbackProducts().find((p) => p.slug === slug) ?? null;
  }
}

export async function getActiveCategories(): Promise<StoreCategory[]> {
  try {
    const rows = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
      },
    });

    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      productCount: c._count.products,
    }));
  } catch (err) {
    console.error("[store-data] getActiveCategories fallback:", err);
    return [
      {
        id: "cat-outerwear",
        name: "Outerwear",
        slug: "outerwear",
        description: "Architectural trenches, vests, and technical jackets.",
        image: "/images/product-trench.jpg",
        productCount: 3,
      },
      {
        id: "cat-tops",
        name: "Tops",
        slug: "tops",
        description: "Heavyweight poplin shirting and boxy jersey tees.",
        image: "/images/product-shirt.jpg",
        productCount: 2,
      },
      {
        id: "cat-bottoms",
        name: "Bottoms",
        slug: "bottoms",
        description: "Wide-leg tailored cargo and utility trousers.",
        image: "/images/product-trouser.jpg",
        productCount: 1,
      },
    ];
  }
}

export async function getActiveBanners(
  placement?: "HERO" | "MID_PAGE"
): Promise<StoreBanner[]> {
  try {
    return await prisma.promotionalBanner.findMany({
      where: {
        isActive: true,
        ...(placement ? { placement } : {}),
      },
      orderBy: { displayOrder: "asc" },
    });
  } catch (err) {
    console.error("[store-data] getActiveBanners fallback:", err);
    if (placement === "MID_PAGE") return [];
    return HERO_SLIDES.map((s, idx) => ({
      id: `fallback-hero-${idx + 1}`,
      title: s.headline,
      subtitle: `${s.collection} — ${s.subcopy}`,
      ctaLabel: s.ctaLabel,
      destinationUrl: "/shop",
      imageUrl: s.image,
      placement: "HERO",
      displayOrder: idx + 1,
    }));
  }
}

export async function getStoreConfig() {
  const cfg = await prisma.storeConfig.findUnique({
    where: { id: "default" },
  });
  return (
    cfg ?? {
      id: "default",
      storeName: "KANTO LUXURY WEARS",
      supportEmail: "concierge@kantowears.com",
      supportPhone: "+234 800 526 8600",
      currency: "USD",
      currencySymbol: "$",
      defaultDeliveryFee: 15,
      freeShippingThreshold: 120,
      deliveryRulesJson: "[]",
      lowStockDefaultThreshold: 5,
      updatedAt: new Date(),
    }
  );
}
