import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ensureCoreCategories } from "@/lib/categories";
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

  const primaryImage = sortedImages[0]?.url || "/images/catalogue/kanto-burgundy-knit-cuban.jpg";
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

const REMOVED_CATEGORY_SLUGS = ["top-collections", "vintage", "vintage-wear"];

const getCachedAllPublishedProducts = unstable_cache(
  async (): Promise<StoreProductWithStock[]> => {
    try {
      const rows = await prisma.product.findMany({
        where: {
          isPublished: true,
          category: { slug: { notIn: REMOVED_CATEGORY_SLUGS } },
        },
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { displayOrder: "asc" } },
          variations: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return rows.map(mapProductRecord);
    } catch (err) {
      console.error("[store-data] Failed to fetch products:", err);
      return [];
    }
  },
  ["published-products"],
  { revalidate: 30, tags: ["store-data"] }
);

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
  let mapped = [...(await getCachedAllPublishedProducts())];

  if (filters?.categorySlug && filters.categorySlug !== "all") {
    const target = filters.categorySlug.toLowerCase();
    mapped = mapped.filter((p) => p.category.toLowerCase() === target);
  }
  if (filters?.featuredOnly) mapped = mapped.filter((p) => p.featured);
  if (filters?.newArrivalsOnly) mapped = mapped.filter((p) => p.isNewArrival);
  if (filters?.bestSellersOnly) mapped = mapped.filter((p) => p.isBestSeller);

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
  const all = await getCachedAllPublishedProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export const getActiveCategories = unstable_cache(
  async (): Promise<StoreCategory[]> => {
    try {
      await ensureCoreCategories();
      const rows = await prisma.category.findMany({
        where: {
          isActive: true,
          slug: { notIn: REMOVED_CATEGORY_SLUGS },
        },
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
      console.error("[store-data] Failed to fetch categories:", err);
      return [];
    }
  },
  ["active-categories"],
  { revalidate: 30, tags: ["store-data"] }
);

const getCachedAllBanners = unstable_cache(
  async (): Promise<StoreBanner[]> => {
    try {
      return await prisma.promotionalBanner.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
      });
    } catch (err) {
      console.error("[store-data] Failed to fetch banners:", err);
      return [];
    }
  },
  ["active-banners"],
  { revalidate: 30, tags: ["store-data"] }
);

export async function getActiveBanners(
  placement?: "HERO" | "MID_PAGE"
): Promise<StoreBanner[]> {
  const all = await getCachedAllBanners();
  return placement ? all.filter((b) => b.placement === placement) : all;
}

export const getStoreConfig = unstable_cache(
  async () => {
    const fallback = {
      id: "default",
      storeName: "KANTO LUXURY WEARS",
      supportEmail: "support@kantoluxuryfashion.shop",
      supportPhone: "+234 800 526 8600",
      currency: "NGN",
      currencySymbol: "₦",
      defaultDeliveryFee: 24000,
      freeShippingThreshold: 192000,
      deliveryRulesJson: "[]",
      lowStockDefaultThreshold: 5,
      updatedAt: new Date(),
    };
    try {
      const cfg = await prisma.storeConfig.findUnique({
        where: { id: "default" },
      });
      return cfg ?? fallback;
    } catch (err) {
      console.error("[store-data] Failed to fetch store config:", err);
      return fallback;
    }
  },
  ["store-config"],
  { revalidate: 30, tags: ["store-data"] }
);
