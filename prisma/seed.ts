import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KANTO LUXURY WEARS core configuration...");

  // 1. Primary Administrator Account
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
      supportEmail: "kantowears@gmail.com",
      supportPhone: "+234 800 526 8600",
      currency: "USD",
      currencySymbol: "$",
      defaultDeliveryFee: 15,
      freeShippingThreshold: 120,
      deliveryRulesJson: JSON.stringify([]),
      lowStockDefaultThreshold: 10,
    },
  });

  // 3. Initial Categories (PRD Section 6)
  const categoryDefs = [
    {
      name: "VINTAGE WEAR",
      slug: "vintage-wear",
      description: "Curated vintage luxury pieces.",
      displayOrder: 1,
    },
    {
      name: "CUBAN WEAR",
      slug: "cuban-wear",
      description: "Signature Cuban shirts and resort sets.",
      displayOrder: 2,
    },
    {
      name: "PANTS",
      slug: "pants",
      description: "Tailored trousers and relaxed silhouettes.",
      displayOrder: 3,
    },
    {
      name: "TOP COLLECTIONS",
      slug: "top-collections",
      description: "Featured seasonal collections.",
      displayOrder: 4,
    },
  ];

  for (const cat of categoryDefs) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        ...cat,
        isActive: true,
        showOnHomepage: true,
      },
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
