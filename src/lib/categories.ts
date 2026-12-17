import { prisma } from "@/lib/prisma";

export const CORE_CATEGORIES = [
  {
    name: "CUBAN WEAR",
    slug: "cuban-wear",
    description: "Signature Cuban shirts and resort sets.",
    displayOrder: 1,
  },
  {
    name: "PANTS",
    slug: "pants",
    description: "Tailored trousers and relaxed silhouettes.",
    displayOrder: 2,
  },
  {
    name: "SHOES",
    slug: "shoes",
    description: "Architectural leather footwear and luxury loafers.",
    displayOrder: 3,
  },
  {
    name: "ACCESSORIES",
    slug: "accessories",
    description: "Refined leather goods, headwear, and finishing pieces.",
    displayOrder: 4,
  },
] as const;

/**
 * Ensures core storefront categories (including Shoes and Accessories) exist
 * in the database without overwriting any admin customizations.
 */
export async function ensureCoreCategories(): Promise<void> {
  try {
    const existing = await prisma.category.findMany({
      where: { slug: { in: CORE_CATEGORIES.map((c) => c.slug) } },
      select: { slug: true },
    });
    const existingSlugs = new Set(existing.map((c) => c.slug));
    const missing = CORE_CATEGORIES.filter((c) => !existingSlugs.has(c.slug));

    if (missing.length === 0) return;

    await Promise.all(
      missing.map((cat) =>
        prisma.category.upsert({
          where: { slug: cat.slug },
          update: {},
          create: {
            ...cat,
            isActive: true,
            showOnHomepage: true,
          },
        })
      )
    );
  } catch (err) {
    console.error("[ensureCoreCategories] Failed to ensure core categories:", err);
  }
}
