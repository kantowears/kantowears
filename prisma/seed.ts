import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KANTO LUXURY WEARS database...");

  // 1. Admin User
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "KantoAdmin2026!";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.adminUser.upsert({
    where: { email: "kantowears@gmail.com" },
    update: {
      name: "Kanto Creative Director",
      role: "ADMIN",
      isActive: true,
    },
    create: {
      email: "kantowears@gmail.com",
      name: "Kanto Creative Director",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  // 2. Store Config
  await prisma.storeConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "KANTO LUXURY WEARS",
      supportEmail: "contact@kanto.shop",
      supportPhone: "+234 800 526 8600",
      currency: "USD",
      currencySymbol: "$",
      defaultDeliveryFee: 15,
      freeShippingThreshold: 120,
      deliveryRulesJson: JSON.stringify([
        { state: "Lagos", fee: 10 },
        { state: "Abuja", fee: 15 },
        { state: "Rivers", fee: 18 },
      ]),
      lowStockDefaultThreshold: 10,
    },
  });

  // 3. Categories
  const categoryDefs = [
    {
      name: "OUTERWEAR",
      slug: "outerwear",
      description: "Architectural trenches, technical vests, and statement track jackets.",
      image: "/images/product-trench.jpg",
      displayOrder: 1,
    },
    {
      name: "TOPS",
      slug: "tops",
      description: "Heavyweight organic poplin shirting and 300gsm combed cotton tees.",
      image: "/images/product-shirt.jpg",
      displayOrder: 2,
    },
    {
      name: "BOTTOMS",
      slug: "bottoms",
      description: "Wide-leg tailored cargo trousers and structured suiting silhouettes.",
      image: "/images/product-trouser.jpg",
      displayOrder: 3,
    },
    {
      name: "ACCESSORIES",
      slug: "accessories",
      description: "Minimalist obsidian leather goods and crimson-accented hardware.",
      image: "/images/lookbook-campaign.jpg",
      displayOrder: 4,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoryDefs) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        image: cat.image,
        displayOrder: cat.displayOrder,
        isActive: true,
      },
      create: cat,
    });
    categoryMap[cat.name] = saved.id;
  }

  // 4. Products with Images & Variations
  const productDefs = [
    {
      slug: "kanto-monolith-trench",
      sku: "KW-OUT-01",
      name: "Kanto Monolith Trench",
      category: "OUTERWEAR",
      price: 310,
      discountPrice: 245,
      badge: "NEW DROP",
      colorway: "Obsidian / Crimson Lining",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      description:
        "An architectural oversized trench cut from water-repellent Japanese technical gabardine. Features concealed storm placket, structured raglan shoulders, and a subtle signal-crimson interior facing.",
      details: [
        "100% High-density technical cotton-nylon blend",
        "Concealed horn-button storm closure",
        "Signal crimson interior piping & woven label",
        "Relaxed, drop-shoulder editorial fit",
      ],
      images: [
        { url: "/images/product-trench.jpg", alt: "Kanto Monolith Trench Front", isPrimary: true },
        { url: "/images/hero-monolith.jpg", alt: "Kanto Monolith Trench Editorial", isPrimary: false },
      ],
      variations: [
        { size: "S", stock: 6 },
        { size: "M", stock: 12 },
        { size: "L", stock: 9 },
        { size: "XL", stock: 4 },
      ],
    },
    {
      slug: "crimson-seam-shirt",
      sku: "KW-TOP-02",
      name: "Crimson Seam Boxy Shirt",
      category: "TOPS",
      price: 118,
      discountPrice: null,
      badge: "NEW DROP",
      colorway: "Stark White / Signal Red",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      description:
        "Crisp heavyweight organic poplin shirt engineered with a cropped, boxy drape. Finished with exposed crimson contrast bar-tack stitching and a minimalist chest tab.",
      details: [
        "240gsm 100% organic cotton poplin",
        "Signal crimson contrast bar-tack reinforcement",
        "Boxy silhouette with split side hems",
        "Matte black custom engraved buttons",
      ],
      images: [
        { url: "/images/product-shirt.jpg", alt: "Crimson Seam Boxy Shirt", isPrimary: true },
      ],
      variations: [
        { size: "S", stock: 10 },
        { size: "M", stock: 14 },
        { size: "L", stock: 8 },
        { size: "XL", stock: 5 },
      ],
    },
    {
      slug: "obsidian-utility-vest",
      sku: "KW-OUT-03",
      name: "Obsidian Utility Vest",
      category: "OUTERWEAR",
      price: 195,
      discountPrice: 165,
      badge: "LOW STOCK",
      colorway: "Matte Black",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      description:
        "Modular layering vest with four dimensional gusset pockets and tonal hardware. Designed to sit cleanly over shirting or under the Monolith Trench.",
      details: [
        "Ripstop matte nylon shell with breathable mesh lining",
        "Dual-entry chest and waist cargo pockets",
        "Two-way matte black metal zipper",
        "Adjustable side-cinch webbing",
      ],
      images: [
        { url: "/images/product-vest.jpg", alt: "Obsidian Utility Vest", isPrimary: true },
      ],
      variations: [
        { size: "S", stock: 2 },
        { size: "M", stock: 3 },
        { size: "L", stock: 1 },
        { size: "XL", stock: 0 },
      ],
    },
    {
      slug: "signal-red-track-jacket",
      sku: "KW-OUT-04",
      name: "Signal Red Track Jacket",
      category: "OUTERWEAR",
      price: 185,
      discountPrice: null,
      badge: "LIMITED",
      colorway: "Signal Crimson / Obsidian / White",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      description:
        "Our signature tri-color statement piece. Color-blocked in Signal Crimson and Obsidian Black with razor-sharp white piping along the articulated sleeves.",
      details: [
        "Heavyweight double-knit technical interlock",
        "High stand collar with concealed zip garage",
        "Crisp white contrast piping",
        "Ribbed cuffs and cropped hem",
      ],
      images: [
        { url: "/images/product-jacket.jpg", alt: "Signal Red Track Jacket", isPrimary: true },
      ],
      variations: [
        { size: "S", stock: 5 },
        { size: "M", stock: 8 },
        { size: "L", stock: 7 },
        { size: "XL", stock: 3 },
      ],
    },
    {
      slug: "asymmetric-cargo-trouser",
      sku: "KW-BTM-05",
      name: "Asymmetric Cargo Trouser",
      category: "BOTTOMS",
      price: 180,
      discountPrice: 150,
      badge: "ARCHIVE",
      colorway: "Obsidian Black",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      description:
        "Wide-leg tailored trouser with an asymmetric pleated front and concealed knee articulation. Balances formal drape with streetwear utility.",
      details: [
        "Structured wool-poly suiting twill",
        "Asymmetric single-side cargo pocket",
        "Deep front pleats with elongated belt loops",
        "Wide, puddle-ready straight hem",
      ],
      images: [
        { url: "/images/product-trouser.jpg", alt: "Asymmetric Cargo Trouser", isPrimary: true },
      ],
      variations: [
        { size: "S", stock: 7 },
        { size: "M", stock: 11 },
        { size: "L", stock: 9 },
        { size: "XL", stock: 4 },
      ],
    },
    {
      slug: "archive-boxy-tee",
      sku: "KW-TOP-06",
      name: "Archive Monolith Tee",
      category: "TOPS",
      price: 68,
      discountPrice: null,
      badge: "NEW DROP",
      colorway: "Pure White / Black & Red Print",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      description:
        "300gsm heavyweight combed cotton jersey tee with a structured mock-rib collar and high-density Kanto Wears geometric chest graphic.",
      details: [
        "300gsm heavyweight 100% combed cotton",
        "Thick 1.2-inch ribbed collar that holds shape",
        "Puff-ink black & crimson chest emblem",
        "Pre-shrunk, boxy drop-shoulder cut",
      ],
      images: [
        { url: "/images/product-tee.jpg", alt: "Archive Monolith Tee", isPrimary: true },
      ],
      variations: [
        { size: "S", stock: 15 },
        { size: "M", stock: 20 },
        { size: "L", stock: 18 },
        { size: "XL", stock: 10 },
      ],
    },
    {
      slug: "monolith-crossbody-sling",
      sku: "KW-ACC-07",
      name: "Monolith Technical Sling",
      category: "ACCESSORIES",
      price: 135,
      discountPrice: 110,
      badge: "LIMITED",
      colorway: "Obsidian / Crimson Zip",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      description:
        "Structured ballistic-nylon crossbody sling with matte black cobra buckle and signature crimson waterproof zip pulls.",
      details: [
        "1680D ballistic nylon exterior",
        "Weatherproof YKK AquaGuard zippers",
        "Internal padded tech sleeve",
        "Quick-release anodized aluminum buckle",
      ],
      images: [
        { url: "/images/lookbook-campaign.jpg", alt: "Monolith Technical Sling", isPrimary: true },
      ],
      variations: [
        { size: "ONE SIZE", stock: 9 },
      ],
    },
  ];

  for (const prod of productDefs) {
    const existing = await prisma.product.findUnique({
      where: { slug: prod.slug },
    });

    if (!existing) {
      await prisma.product.create({
        data: {
          slug: prod.slug,
          sku: prod.sku,
          name: prod.name,
          description: prod.description,
          details: JSON.stringify(prod.details),
          price: prod.price,
          discountPrice: prod.discountPrice,
          badge: prod.badge,
          colorway: prod.colorway,
          isFeatured: prod.isFeatured,
          isBestSeller: prod.isBestSeller,
          isNewArrival: prod.isNewArrival,
          isPublished: true,
          categoryId: categoryMap[prod.category],
          images: {
            create: prod.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt,
              displayOrder: idx,
              isPrimary: img.isPrimary,
            })),
          },
          variations: {
            create: prod.variations.map((v) => ({
              size: v.size,
              color: prod.colorway,
              sku: `${prod.sku}-${v.size.replace(/\s+/g, "")}`,
              stock: v.stock,
              lowStockThreshold: 5,
            })),
          },
        },
      });
    }
  }

  // 5. Promotional Banners
  const existingBanners = await prisma.promotionalBanner.count();
  if (existingBanners === 0) {
    await prisma.promotionalBanner.createMany({
      data: [
        {
          title: "BUILT IN CONTRAST.",
          subtitle:
            "DROP 04 // CRIMSON MONOLITH — Architectural silhouettes engineered in obsidian black, stark white, and signal crimson.",
          ctaLabel: "SHOP DROP 04",
          destinationUrl: "/shop",
          imageUrl: "/images/hero-monolith.jpg",
          placement: "HERO",
          displayOrder: 1,
          isActive: true,
        },
        {
          title: "SHARP SILHOUETTES.",
          subtitle:
            "OUTERWEAR // TECHNICAL TAILORING — Weather-resistant trenches and modular vests cut for urban movement.",
          ctaLabel: "EXPLORE OUTERWEAR",
          destinationUrl: "/category/outerwear",
          imageUrl: "/images/product-trench.jpg",
          placement: "HERO",
          displayOrder: 2,
          isActive: true,
        },
        {
          title: "PRECISION STITCH.",
          subtitle:
            "SHIRTING // RED SEAM SERIES — Heavyweight poplin shirting accented with signature crimson seamwork.",
          ctaLabel: "VIEW TOPS",
          destinationUrl: "/category/tops",
          imageUrl: "/images/product-shirt.jpg",
          placement: "HERO",
          displayOrder: 3,
          isActive: true,
        },
        {
          title: "KINETIC FORM.",
          subtitle:
            "TRACK // SIGNAL EDITION — High-contrast color-blocked track layers and wide-leg utility trousers.",
          ctaLabel: "SHOP THE LINEUP",
          destinationUrl: "/category/bottoms",
          imageUrl: "/images/product-jacket.jpg",
          placement: "HERO",
          displayOrder: 4,
          isActive: true,
        },
        {
          title: "SHADOW & CRIMSON // AUTUMN EDITORIAL",
          subtitle:
            "Limited-run luxury silhouettes crafted for presence. Explore the full campaign lookbook.",
          ctaLabel: "EXPLORE COLLECTION",
          destinationUrl: "/shop",
          imageUrl: "/images/lookbook-campaign.jpg",
          placement: "MID_PAGE",
          displayOrder: 1,
          isActive: true,
        },
      ],
    });
  }

  // 6. Sample Orders for Admin Analytics & Order Management
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const trench = await prisma.product.findUnique({
      where: { slug: "kanto-monolith-trench" },
      include: { variations: true },
    });
    const tee = await prisma.product.findUnique({
      where: { slug: "archive-boxy-tee" },
      include: { variations: true },
    });

    if (trench && tee) {
      const trenchM = trench.variations.find((v) => v.size === "M");
      const teeL = tee.variations.find((v) => v.size === "L");

      await prisma.order.create({
        data: {
          orderReference: "KNT-2026-A104F2",
          customerName: "Adaeze Okafor",
          customerEmail: "adaeze.okafor@example.com",
          customerPhone: "+234 803 412 8890",
          deliveryAddress: "14 Bourdillon Road, Ikoyi",
          state: "Lagos",
          city: "Ikoyi",
          deliveryNotes: "Call upon arrival at gate.",
          subtotal: 313,
          deliveryFee: 0,
          totalAmount: 313,
          status: "DELIVERED",
          paymentStatus: "PAID",
          stockDeducted: true,
          items: {
            create: [
              {
                productId: trench.id,
                variationId: trenchM?.id,
                productName: trench.name,
                productSlug: trench.slug,
                sku: trench.sku,
                size: "M",
                colorway: trench.colorway,
                unitPrice: 245,
                quantity: 1,
                lineTotal: 245,
              },
              {
                productId: tee.id,
                variationId: teeL?.id,
                productName: tee.name,
                productSlug: tee.slug,
                sku: tee.sku,
                size: "L",
                colorway: tee.colorway,
                unitPrice: 68,
                quantity: 1,
                lineTotal: 68,
              },
            ],
          },
          payments: {
            create: {
              provider: "BACHS",
              reference: "bachs_seed_001",
              amount: 313,
              currency: "USD",
              status: "SUCCEEDED",
              verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
            },
          },
          statusHistory: {
            create: [
              { status: "PENDING_PAYMENT", note: "Order created", changedBy: "SYSTEM" },
              { status: "PAID", note: "Payment verified via Bachs.io", changedBy: "BACHS_WEBHOOK" },
              { status: "DELIVERED", note: "Delivered to Ikoyi", changedBy: "admin@kantowears.com" },
            ],
          },
        },
      });

      await prisma.order.create({
        data: {
          orderReference: "KNT-2026-B920C1",
          customerName: "Tunde Bakare",
          customerEmail: "tunde.bakare@example.com",
          customerPhone: "+234 809 221 5541",
          deliveryAddress: "28 Aminu Kano Crescent, Wuse II",
          state: "Abuja",
          city: "Wuse II",
          subtotal: 185,
          deliveryFee: 0,
          totalAmount: 185,
          status: "PROCESSING",
          paymentStatus: "PAID",
          stockDeducted: true,
          items: {
            create: [
              {
                productId: trench.id,
                variationId: trenchM?.id,
                productName: "Signal Red Track Jacket",
                productSlug: "signal-red-track-jacket",
                sku: "KW-OUT-04",
                size: "L",
                colorway: "Signal Crimson / Obsidian / White",
                unitPrice: 185,
                quantity: 1,
                lineTotal: 185,
              },
            ],
          },
          payments: {
            create: {
              provider: "BACHS",
              reference: "bachs_seed_002",
              amount: 185,
              currency: "USD",
              status: "SUCCEEDED",
              verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
            },
          },
          statusHistory: {
            create: [
              { status: "PENDING_PAYMENT", note: "Order created", changedBy: "SYSTEM" },
              { status: "PAID", note: "Payment verified via Bachs.io", changedBy: "BACHS_WEBHOOK" },
              { status: "PROCESSING", note: "Quality check & packaging", changedBy: "admin@kantowears.com" },
            ],
          },
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
