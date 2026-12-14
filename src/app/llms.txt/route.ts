import { BUSINESS_INFO } from "@/lib/business-info";
import { FAQ_ITEMS } from "@/data/faq";
import { absoluteUrl } from "@/lib/seo";
import { getActiveCategories, getPublishedProducts } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function GET() {
  let categories: Awaited<ReturnType<typeof getActiveCategories>> = [];
  let products: Awaited<ReturnType<typeof getPublishedProducts>> = [];

  try {
    [categories, products] = await Promise.all([
      getActiveCategories(),
      getPublishedProducts(),
    ]);
  } catch {
    // Serve core brand and FAQ summary even if database is unavailable
  }

  const lines: string[] = [
    `# ${BUSINESS_INFO.legalName} (${BUSINESS_INFO.tradingName})`,
    "",
    `> ${BUSINESS_INFO.tagline}. Independent architectural streetwear and urban vintage studio based in Lagos, Nigeria, crafting limited-run outerwear, Cuban wear, structured shirting, and precision-tailored trousers in red, black, and white.`,
    "",
    "## Brand & Contact",
    `- Legal Name: ${BUSINESS_INFO.legalName}`,
    `- Trading Name: ${BUSINESS_INFO.tradingName}`,
    `- Studio Address: ${BUSINESS_INFO.address}`,
    `- Concierge Email: ${BUSINESS_INFO.supportEmail}`,
    `- Concierge Phone: ${BUSINESS_INFO.supportPhone}`,
    `- Studio Hours: ${BUSINESS_INFO.hours.join(" | ")}`,
    `- Website: ${absoluteUrl("/")}`,
    "",
    "## Primary Pages",
    `- [Home](${absoluteUrl("/")}): Editorial lookbook, featured drops, and category highlights`,
    `- [Shop Catalog](${absoluteUrl("/shop")}): Full collection of published garments`,
    `- [Frequently Asked Questions](${absoluteUrl("/faq")}): Sizing, drops, shipping, order tracking, returns, and garment care`,
    `- [About Brand](${absoluteUrl("/about")}): Brand manifesto and craftsmanship`,
    `- [Contact Studio](${absoluteUrl("/contact")}): Client concierge and studio hours`,
    `- [Track Order](${absoluteUrl("/track-order")}): Real-time order status lookup`,
    `- [Refund Policy](${absoluteUrl("/refund-policy")}): Returns and exchanges`,
    `- [Privacy Policy](${absoluteUrl("/privacy-policy")}): Data minimization and privacy practices`,
    "",
  ];

  if (categories.length > 0) {
    lines.push("## Categories");
    for (const cat of categories) {
      const desc = cat.description ? ` — ${cat.description}` : "";
      lines.push(
        `- [${cat.name}](${absoluteUrl(`/category/${cat.slug}`)}) (${cat.productCount} pieces)${desc}`
      );
    }
    lines.push("");
  }

  if (products.length > 0) {
    lines.push("## Published Products");
    for (const product of products) {
      const stockLabel =
        product.totalStock > 0 ? "In Stock" : "Out of Stock";
      const sizes = product.sizes.join(", ");
      lines.push(
        `- [${product.name}](${absoluteUrl(`/product/${product.slug}`)}) — $${product.price.toFixed(2)} USD | Category: ${product.category} | Colorway: ${product.colorway} | Sizes: ${sizes} | ${stockLabel} | ${product.description}`
      );
    }
    lines.push("");
  }

  lines.push("## Key FAQ");
  for (const item of FAQ_ITEMS) {
    lines.push(`### ${item.question}`);
    lines.push(item.answer);
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}

