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

  // 4. Initial Approved Bus-Stop Junctions
  const busParkDefs = [
    {
      name: "Ojota Bus Stop / New Garage Junction",
      state: "Lagos",
      city: "Ojota",
      address: "Ikorodu Road, Ojota New Garage Bus Stop, Lagos",
      latitude: 6.5877,
      longitude: 3.3792,
      contactInfo: "+234 800 526 8601",
      pickupInstructions:
        "Present your KANTO Order Reference and valid photo ID at the Ojota dispatch point.",
      transportCharge: 5000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Ojodu Berger Bus Stop / Junction",
      state: "Lagos",
      city: "Berger (Ojodu)",
      address: "Lagos-Ibadan Expressway, Ojodu Berger Bus Stop, Lagos",
      latitude: 6.6476,
      longitude: 3.3746,
      contactInfo: "+234 800 526 8602",
      pickupInstructions:
        "Present your KANTO Order Reference and valid photo ID at the Berger dispatch point.",
      transportCharge: 5500,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Oshodi Under-Bridge / Transport Interchange",
      state: "Lagos",
      city: "Oshodi",
      address: "Agege Motor Road, Oshodi Under-Bridge Junction, Lagos",
      latitude: 6.5569,
      longitude: 3.3489,
      contactInfo: "+234 800 526 8603",
      pickupInstructions:
        "Present your KANTO Order Reference and valid photo ID at the Oshodi pickup desk.",
      transportCharge: 5000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Iyana Ipaja Bus Stop / Roundabout",
      state: "Lagos",
      city: "Alimosho",
      address: "Lagos-Abeokuta Expressway, Iyana Ipaja Roundabout, Lagos",
      latitude: 6.6186,
      longitude: 3.2974,
      contactInfo: "+234 800 526 8604",
      pickupInstructions:
        "Present your KANTO Order Reference and phone number at the Iyana Ipaja collection point.",
      transportCharge: 6000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Ajah Under-Bridge / Roundabout",
      state: "Lagos",
      city: "Ajah",
      address: "Lekki-Epe Expressway, Ajah Under-Bridge Junction, Lagos",
      latitude: 6.4698,
      longitude: 3.5852,
      contactInfo: "+234 800 526 8605",
      pickupInstructions:
        "Present your KANTO Order Reference and valid photo ID at the Ajah pickup point.",
      transportCharge: 7000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Berger Junction (Wuse / Utako)",
      state: "Abuja (FCT)",
      city: "Utako",
      address: "Obafemi Awolowo Way / Herbert Macaulay Way, Berger Junction, Abuja",
      latitude: 9.0663,
      longitude: 7.4426,
      contactInfo: "+234 800 526 8606",
      pickupInstructions:
        "Present your KANTO Order Reference and waybill code at the Berger Junction pickup point.",
      transportCharge: 18000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Area 1 Roundabout (Garki)",
      state: "Abuja (FCT)",
      city: "Garki",
      address: "Moshood Abiola Way, Area 1 Roundabout, Garki, Abuja",
      latitude: 9.0352,
      longitude: 7.4728,
      contactInfo: "+234 800 526 8607",
      pickupInstructions:
        "Present your KANTO Order Reference and valid photo ID at the Area 1 collection point.",
      transportCharge: 18000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Waterlines Junction (Aba Road)",
      state: "Rivers",
      city: "Port Harcourt",
      address: "Aba Road, Waterlines Junction, Port Harcourt",
      latitude: 4.8156,
      longitude: 7.0124,
      contactInfo: "+234 800 526 8608",
      pickupInstructions:
        "Show your KANTO Order Reference and valid ID at the Waterlines pickup point.",
      transportCharge: 18000,
      isActive: true,
      isApproved: true,
    },
    {
      name: "Rumuokoro Roundabout",
      state: "Rivers",
      city: "Port Harcourt",
      address: "East-West Road, Rumuokoro Roundabout, Port Harcourt",
      latitude: 4.8689,
      longitude: 6.9993,
      contactInfo: "+234 800 526 8609",
      pickupInstructions:
        "Show your KANTO Order Reference and valid ID at the Rumuokoro collection desk.",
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
