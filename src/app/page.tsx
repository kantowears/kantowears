import {
  getActiveBanners,
  getActiveCategories,
  getPublishedProducts,
} from "@/lib/store-data";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, allBanners] = await Promise.all([
    getPublishedProducts(),
    getActiveCategories(),
    getActiveBanners(),
  ]);

  const heroBanners = allBanners.filter((b) => b.placement === "HERO");
  const midBanner = allBanners.find((b) => b.placement === "MID_PAGE") ?? null;

  return (
    <StorefrontClient
      products={products}
      categories={categories}
      heroBanners={heroBanners}
      midBanner={midBanner}
    />
  );
}
