import { describe, it, expect, afterEach } from "vitest";
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchema,
  buildWebSiteSchema,
  getSiteUrl,
} from "@/lib/seo";
import { FAQ_ITEMS } from "@/data/faq";
import type { StoreProductWithStock } from "@/lib/store-data";

describe("SEO & AEO helpers", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalUrl;
    }
  });

  it("normalizes site URL and resolves absolute paths", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kantowears.com/";
    expect(getSiteUrl()).toBe("https://kantowears.com");
    expect(absoluteUrl("/")).toBe("https://kantowears.com");
    expect(absoluteUrl("/faq")).toBe("https://kantowears.com/faq");
    expect(absoluteUrl("shop")).toBe("https://kantowears.com/shop");
    expect(absoluteUrl("https://cdn.example.com/img.jpg")).toBe(
      "https://cdn.example.com/img.jpg"
    );
  });

  it("builds valid Organization and WebSite JSON-LD schemas", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kantowears.com";
    const org = buildOrganizationSchema();
    const site = buildWebSiteSchema();

    expect(org["@type"]).toBe("ClothingStore");
    expect(org.url).toBe("https://kantowears.com");
    expect(org.address["@type"]).toBe("PostalAddress");
    expect(site["@type"]).toBe("WebSite");
    expect(site.potentialAction["@type"]).toBe("SearchAction");
    expect(site.potentialAction.target.urlTemplate).toBe(
      "https://kantowears.com/shop?q={search_term_string}"
    );
  });

  it("builds Product JSON-LD with InStock / OutOfStock availability", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kantowears.com";
    const baseProduct: StoreProductWithStock = {
      id: "prod-1",
      slug: "crimson-monolith-trench",
      sku: "KNT-001",
      name: "Burgundy Open-Knit Cuban",
      category: "CUBAN WEAR",
      price: 240,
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
    expect(inStockSchema.offers.price).toBe("240.00");
    expect(inStockSchema.offers.availability).toBe("https://schema.org/InStock");

    const outOfStockSchema = buildProductSchema({ ...baseProduct, totalStock: 0 });
    expect(outOfStockSchema.offers.availability).toBe(
      "https://schema.org/OutOfStock"
    );
  });

  it("builds BreadcrumbList and FAQPage schemas", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kantowears.com";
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

