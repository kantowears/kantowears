import {
  getActiveBanners,
  getActiveCategories,
  getPublishedProducts,
} from "@/lib/store-data";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, heroBanners, midBanners] = await Promise.all([
    getPublishedProducts(),
    getActiveCategories(),
    getActiveBanners("HERO"),
    getActiveBanners("MID_PAGE"),
  ]);

  return (
    <StorefrontClient
      products={products}
      categories={categories}
      heroBanners={heroBanners}
      midBanner={midBanners[0] ?? null}
    />
  );
}
