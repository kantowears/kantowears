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
      supportEmail: "support@kantoluxuryfashion.shop",
      supportPhone: "+234 800 526 8600",
      currency: "NGN",
      currencySymbol: "₦",
      defaultDeliveryFee: 24000,
      freeShippingThreshold: 192000,
      deliveryRulesJson: JSON.stringify([]),
      lowStockDefaultThreshold: 10,
    },
  });

  // 3. Initial Categories (Cuban Wear, Pants, Shoes, Accessories)
  const categoryDefs = [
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

  // 4. Initial Approved Bus Parks
  const busParkDefs = [
    {
      name: "GIGM Terminal — Lekki Phase 1",
      state: "Lagos",
      city: "Lekki",
      address: "Plot 4, Admiralty Way, Lekki Phase 1, Lagos",
      latitude: 6.4474,
      longitude: 3.4723,
      contactInfo: "+234 800 526 8601",
      pickupInstructions:
        "Present your KANTO Order Reference and a valid photo ID at the GIGM Priority Dispatch Desk.",
      transportCharge: 8000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "ABC Transport Terminal — Ikeja",
      state: "Lagos",
      city: "Ikeja",
      address: "18 Obafemi Awolowo Way, Ikeja, Lagos",
      latitude: 6.6018,
      longitude: 3.3515,
      contactInfo: "+234 800 526 8602",
      pickupInstructions:
        "Collect at the Waybill & Parcel Counter with your Order Reference and phone number.",
      transportCharge: 10000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "GUO Transport Park — Utako",
      state: "Abuja (FCT)",
      city: "Utako",
      address: "Plot 112, Ekukinam Street, Utako District, Abuja",
      latitude: 9.0663,
      longitude: 7.4426,
      contactInfo: "+234 800 526 8603",
      pickupInstructions:
        "Proceed to the Parcel Collection Office with your Order Reference and waybill code.",
      transportCharge: 20000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Peace Mass Transit — Port Harcourt",
      state: "Rivers",
      city: "Port Harcourt",
      address: "240 Aba Road, GRA Phase 2, Port Harcourt",
      latitude: 4.8156,
      longitude: 7.0498,
      contactInfo: "+234 800 526 8604",
      pickupInstructions:
        "Show your KANTO Order Reference and valid ID at the Express Cargo Desk.",
      transportCharge: 18000,
      isActive: true,
      isApproved: true,
    },
  ];

  const existingParksCount = await prisma.busPark.count();
  if (existingParksCount === 0) {
    await prisma.busPark.createMany({ data: busParkDefs });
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
