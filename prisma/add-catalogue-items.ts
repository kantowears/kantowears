import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function randomPriceBetween9And12(): number {
  const choices = [9, 9.5, 10, 10.5, 11, 11.5, 12];
  return choices[Math.floor(Math.random() * choices.length)];
}

async function main() {
  const cubanCategory = await prisma.category.upsert({
    where: { slug: "cuban-wear" },
    update: {
      name: "Cuban Wear",
      isActive: true,
      image: "/images/catalogue/cream-knit-terracotta-set.jpg",
    },
    create: {
      name: "Cuban Wear",
      slug: "cuban-wear",
      description:
        "Breathable open-knit camp-collar shirts and coordinated Cuban two-piece sets.",
      image: "/images/catalogue/cream-knit-terracotta-set.jpg",
      displayOrder: 5,
      isActive: true,
    },
  });

  const vintageCategory = await prisma.category.upsert({
    where: { slug: "vintage" },
    update: {
      name: "Vintage",
      isActive: true,
      image: "/images/catalogue/woodland-stag-vintage-set.jpg",
    },
    create: {
      name: "Vintage",
      slug: "vintage",
      description:
        "Heritage motif shirts and coordinated vintage-inspired two-piece sets.",
      image: "/images/catalogue/woodland-stag-vintage-set.jpg",
      displayOrder: 6,
      isActive: true,
    },
  });

  const items = [
    {
      slug: "kanto-cave-motif-cuban-set",
      sku: "KW-VIN-08",
      name: "Cave Motif Cuban Two-Piece Set",
      categoryId: vintageCategory.id,
      colorway: "Sand / Burgundy",
      image: "/images/catalogue/cave-motif-cuban-set.jpg",
      badge: "NEW DROP",
      isFeatured: true,
      description:
        "Sand camp-collar shirt featuring minimalist cave-art motif paired with tailored burgundy straight-leg trousers.",
      details: [
        "Breathable linen-cotton camp-collar shirt",
        "Matching tailored burgundy pleated trousers",
        "Relaxed resort fit",
      ],
    },
    {
      slug: "kanto-cream-terracotta-cuban-set",
      sku: "KW-CUB-09",
      name: "Cream Open-Knit & Terracotta Set",
      categoryId: cubanCategory.id,
      colorway: "Cream / Terracotta",
      image: "/images/catalogue/cream-knit-terracotta-set.jpg",
      badge: "NEW DROP",
      isFeatured: true,
      description:
        "Cream open-mesh Cuban collar shirt paired with wide-leg terracotta tailored trousers.",
      details: [
        "Textured open-knit camp-collar shirt",
        "Wide-leg cuffed terracotta trousers",
        "Signature Kanto relaxed drape",
      ],
    },
    {
      slug: "kanto-crimson-open-knit-cuban",
      sku: "KW-CUB-10",
      name: "Crimson Textured Open-Knit Cuban Shirt",
      categoryId: cubanCategory.id,
      colorway: "Crimson Wine",
      image: "/images/catalogue/crimson-open-knit-cuban.jpg",
      badge: "BEST SELLER",
      isFeatured: true,
      description:
        "Deep crimson textured open-knit short-sleeve Cuban collar shirt with contrast rim buttons.",
      details: [
        "100% breathable textured open-knit cotton blend",
        "Structured camp collar",
        "Contrast rimmed button closure",
      ],
    },
    {
      slug: "kanto-ivory-ribbed-rust-set",
      sku: "KW-CUB-11",
      name: "Ivory Ribbed Cuban & Rust Trouser Set",
      categoryId: cubanCategory.id,
      colorway: "Ivory / Rust",
      image: "/images/catalogue/ivory-ribbed-rust-set.jpg",
      badge: "NEW DROP",
      isFeatured: false,
      description:
        "Ivory vertical-ribbed Cuban collar shirt paired with crisp rust-orange pleated trousers.",
      details: [
        "Lightweight vertical-rib knit shirt",
        "Pleated rust tailored trousers",
        "Effortless two-piece warm-weather styling",
      ],
    },
    {
      slug: "kanto-burnt-orange-knit-cuban",
      sku: "KW-CUB-12",
      name: "Burnt Orange Open-Knit Cuban Shirt",
      categoryId: cubanCategory.id,
      colorway: "Burnt Orange",
      image: "/images/catalogue/burnt-orange-knit-cuban.jpg",
      badge: null,
      isFeatured: false,
      description:
        "Rich burnt-orange open-weave Cuban collar shirt designed for breathable all-day wear.",
      details: [
        "Airy geometric open-knit weave",
        "Relaxed boxy short-sleeve cut",
        "Camp collar with contrast button front",
      ],
    },
    {
      slug: "kanto-royal-purple-knit-cuban",
      sku: "KW-CUB-13",
      name: "Royal Purple Open-Knit Cuban Shirt",
      categoryId: cubanCategory.id,
      colorway: "Royal Purple",
      image: "/images/catalogue/royal-purple-knit-cuban.jpg",
      badge: null,
      isFeatured: false,
      description:
        "Deep royal purple textured open-knit Cuban collar shirt with tonal sheen and crisp drape.",
      details: [
        "Textured open-knit fabrication",
        "Relaxed camp collar silhouette",
        "Contrast metallic-rim buttons",
      ],
    },
    {
      slug: "kanto-atelier-burgundy-cuban",
      sku: "KW-CUB-14",
      name: "Kanto Atelier Burgundy Knit Cuban Shirt",
      categoryId: cubanCategory.id,
      colorway: "Burgundy",
      image: "/images/catalogue/kanto-burgundy-knit-cuban.jpg",
      badge: "LIMITED",
      isFeatured: true,
      description:
        "Signature Kanto atelier burgundy open-knit Cuban collar shirt finished with woven neck label.",
      details: [
        "Signature Kanto woven neck label",
        "Breathable wavy-rib open-knit fabric",
        "Relaxed resort fit",
      ],
    },
    {
      slug: "kanto-espresso-open-knit-cuban",
      sku: "KW-CUB-15",
      name: "Espresso Brown Open-Knit Cuban Shirt",
      categoryId: cubanCategory.id,
      colorway: "Espresso Brown",
      image: "/images/catalogue/espresso-open-knit-cuban.jpg",
      badge: null,
      isFeatured: false,
      description:
        "Deep espresso brown textured open-knit Cuban collar shirt with breathable perforated weave.",
      details: [
        "Textured open-knit espresso weave",
        "Camp collar with contrast buttons",
        "Easy-drape short-sleeve fit",
      ],
    },
    {
      slug: "kanto-woodland-stag-vintage-set",
      sku: "KW-VIN-16",
      name: "Woodland Stag Vintage Two-Piece Set",
      categoryId: vintageCategory.id,
      colorway: "Ivory Print / Espresso",
      image: "/images/catalogue/woodland-stag-vintage-set.jpg",
      badge: "NEW DROP",
      isFeatured: true,
      description:
        "Vintage-inspired woodland stag print short-sleeve shirt paired with deep espresso tailored trousers.",
      details: [
        "All-over heritage woodland stag print shirt",
        "Tailored espresso brown straight-leg trousers",
        "Coordinated vintage-editorial set",
      ],
    },
    {
      slug: "kanto-cream-espresso-cuban-set",
      sku: "KW-CUB-17",
      name: "Cream Open-Knit & Espresso Trouser Set",
      categoryId: cubanCategory.id,
      colorway: "Cream / Espresso",
      image: "/images/catalogue/cream-knit-espresso-set.jpg",
      badge: "BEST SELLER",
      isFeatured: true,
      description:
        "Cream open-knit Cuban collar shirt styled with wide-leg espresso brown tailored trousers.",
      details: [
        "Cream textured open-knit Cuban shirt",
        "Wide-leg espresso tailored trousers",
        "Balanced monochrome contrast",
      ],
    },
  ];

  const sizes = ["S", "M", "L", "XL"];

  for (const item of items) {
    const price = randomPriceBetween9And12();

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        details: JSON.stringify(item.details),
        price,
        badge: item.badge,
        colorway: item.colorway,
        isFeatured: item.isFeatured,
        isNewArrival: true,
        isPublished: true,
        categoryId: item.categoryId,
      },
      create: {
        slug: item.slug,
        sku: item.sku,
        name: item.name,
        description: item.description,
        details: JSON.stringify(item.details),
        price,
        badge: item.badge,
        colorway: item.colorway,
        isFeatured: item.isFeatured,
        isBestSeller: item.badge === "BEST SELLER",
        isNewArrival: true,
        isPublished: true,
        categoryId: item.categoryId,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: item.image,
        alt: item.name,
        displayOrder: 0,
        isPrimary: true,
      },
    });

    for (const size of sizes) {
      await prisma.productVariation.upsert({
        where: {
          productId_size_color: {
            productId: product.id,
            size,
            color: item.colorway,
          },
        },
        update: { stock: 12 },
        create: {
          productId: product.id,
          size,
          color: item.colorway,
          sku: `${item.sku}-${size}`,
          stock: 12,
          lowStockThreshold: 3,
        },
      });
    }

    console.log(`Added: ${item.sku} | ${item.name} | $${price.toFixed(2)}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
