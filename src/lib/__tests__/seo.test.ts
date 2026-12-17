import { describe, it, expect, afterEach, vi } from "vitest";
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchema,
  buildWebSiteSchema,
  getSiteUrl,
} from "@/lib/seo";
import { BUSINESS_INFO } from "@/lib/business-info";
import { FAQ_ITEMS } from "@/data/faq";
import type { StoreProductWithStock } from "@/lib/store-data";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

vi.mock("@/lib/store-data", () => ({
  getActiveCategories: vi.fn().mockResolvedValue([
    { slug: "cuban-wear", name: "CUBAN WEAR", productCount: 2 },
  ]),
  getPublishedProducts: vi.fn().mockResolvedValue([
    { slug: "burgundy-open-knit-cuban", name: "Burgundy Open-Knit Cuban" },
  ]),
}));

describe("SEO & AEO helpers", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalUrl;
    }
  });

  it("defaults to www.kantoluxuryfashion.shop and resolves absolute paths", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("https://www.kantoluxuryfashion.shop");
    expect(absoluteUrl("/")).toBe("https://www.kantoluxuryfashion.shop");
    expect(absoluteUrl("/faq")).toBe("https://www.kantoluxuryfashion.shop/faq");

    process.env.NEXT_PUBLIC_SITE_URL = "https://www.kantoluxuryfashion.shop/";
    expect(getSiteUrl()).toBe("https://www.kantoluxuryfashion.shop");
    expect(absoluteUrl("shop")).toBe("https://www.kantoluxuryfashion.shop/shop");
    expect(absoluteUrl("https://cdn.example.com/img.jpg")).toBe(
      "https://cdn.example.com/img.jpg"
    );
  });

  it("exposes configured contact and support emails", () => {
    expect(BUSINESS_INFO.contactEmail).toBe("contact@kantoluxuryfashion.shop");
    expect(BUSINESS_INFO.supportEmail).toBe("support@kantoluxuryfashion.shop");
  });

  it("generates sitemap and robots for www.kantoluxuryfashion.shop", async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls).toContain("https://www.kantoluxuryfashion.shop");
    expect(urls).toContain("https://www.kantoluxuryfashion.shop/shop");
    expect(urls).toContain(
      "https://www.kantoluxuryfashion.shop/category/cuban-wear"
    );
    expect(urls).toContain(
      "https://www.kantoluxuryfashion.shop/product/burgundy-open-knit-cuban"
    );

    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe(
      "https://www.kantoluxuryfashion.shop/sitemap.xml"
    );
    expect(robotsConfig.host).toBe("https://www.kantoluxuryfashion.shop");
  });

  it("builds valid Organization and WebSite JSON-LD schemas", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.kantoluxuryfashion.shop";
    const org = buildOrganizationSchema();
    const site = buildWebSiteSchema();

    expect(org["@type"]).toBe("ClothingStore");
    expect(org.url).toBe("https://www.kantoluxuryfashion.shop");
    expect(org.email).toBe("support@kantoluxuryfashion.shop");
    expect(org.address["@type"]).toBe("PostalAddress");
    expect(site["@type"]).toBe("WebSite");
    expect(site.potentialAction["@type"]).toBe("SearchAction");
    expect(site.potentialAction.target.urlTemplate).toBe(
      "https://www.kantoluxuryfashion.shop/shop?q={search_term_string}"
    );
  });

  it("builds Product JSON-LD with InStock / OutOfStock availability", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.kantoluxuryfashion.shop";
    const baseProduct: StoreProductWithStock = {
      id: "prod-1",
      slug: "crimson-monolith-trench",
      sku: "KNT-001",
      name: "Burgundy Open-Knit Cuban",
      category: "CUBAN WEAR",
      price: 384000,
      colorway: "Crimson / Onyx",
      image: "/images/product-trench.jpg",
      images: ["/images/product-trench.jpg"],
      sizes: ["M", "L"],
      description: "Architectural heavyweight trench.",
      details: ["100% Cotton"],
      featured: true,
      isBestSeller: false,
      isNewArrival: true,
      totalStock: 5,
      variationStock: { M: { id: "v1", stock: 5 } },
    };

    const inStockSchema = buildProductSchema(baseProduct);
    expect(inStockSchema["@type"]).toBe("Product");
    expect(inStockSchema.offers.priceCurrency).toBe("NGN");
    expect(inStockSchema.offers.price).toBe("384000");
    expect(inStockSchema.offers.availability).toBe("https://schema.org/InStock");

    const outOfStockSchema = buildProductSchema({ ...baseProduct, totalStock: 0 });
    expect(outOfStockSchema.offers.availability).toBe(
      "https://schema.org/OutOfStock"
    );
  });

  it("builds BreadcrumbList and FAQPage schemas", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.kantoluxuryfashion.shop";
    const crumbs = buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "FAQ", path: "/faq" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(crumbs.itemListElement[1].position).toBe(2);

    const faqSchema = buildFaqSchema(FAQ_ITEMS);
    expect(faqSchema["@type"]).toBe("FAQPage");
    expect(faqSchema.mainEntity.length).toBe(FAQ_ITEMS.length);
    expect(faqSchema.mainEntity[0]["@type"]).toBe("Question");
  });
});

