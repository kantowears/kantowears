import { BUSINESS_INFO } from "@/lib/business-info";
import type { StoreProductWithStock } from "@/lib/store-data";

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://kantowears.com";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildOrganizationSchema() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": `${siteUrl}/#organization`,
    name: BUSINESS_INFO.tradingName,
    legalName: BUSINESS_INFO.legalName,
    url: siteUrl,
    logo: absoluteUrl("/icons/icon-512.png"),
    image: absoluteUrl("/images/catalogue/kanto-burgundy-knit-cuban.jpg"),
    description:
      "KANTO LUXURY WEARS is an architectural menswear and urban vintage studio based in Lagos, Nigeria, crafting limited-run outerwear, Cuban wear, structured shirting, and precision-tailored trousers.",
    email: BUSINESS_INFO.supportEmail,
    telephone: BUSINESS_INFO.supportPhone,
    priceRange: "$$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "14 Admiralty Way, Lekki Phase 1",
      addressLocality: "Lagos",
      addressRegion: "Lagos State",
      addressCountry: "NG",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "10:00",
        closes: "16:00",
      },
    ],
  };
}

export function buildWebSiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: BUSINESS_INFO.tradingName,
    alternateName: BUSINESS_INFO.legalName,
    url: siteUrl,
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildProductSchema(product: StoreProductWithStock) {
  const siteUrl = getSiteUrl();
  const productUrl = absoluteUrl(`/product/${product.slug}`);
  const images =
    product.images.length > 0
      ? product.images.map(absoluteUrl)
      : [absoluteUrl(product.image)];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description: product.description,
    sku: product.sku,
    category: product.category,
    color: product.colorway,
    image: images,
    brand: {
      "@type": "Brand",
      name: BUSINESS_INFO.tradingName,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "USD",
      price: product.price.toFixed(2),
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
    },
  };
}

export function buildFaqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

