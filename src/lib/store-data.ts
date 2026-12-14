import { prisma } from "@/lib/prisma";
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

  let mapped = rows.map(mapProductRecord);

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
}

export async function getActiveCategories(): Promise<StoreCategory[]> {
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
}

export async function getActiveBanners(
  placement?: "HERO" | "MID_PAGE"
): Promise<StoreBanner[]> {
  return prisma.promotionalBanner.findMany({
    where: {
      isActive: true,
      ...(placement ? { placement } : {}),
    },
    orderBy: { displayOrder: "asc" },
  });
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
