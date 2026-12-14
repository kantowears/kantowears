import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { getStoreConfig } from "@/lib/store-data";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const config = await getStoreConfig();
  return NextResponse.json({ config });
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      storeName?: string;
      supportEmail?: string;
      supportPhone?: string;
      currency?: string;
      currencySymbol?: string;
      defaultDeliveryFee?: number;
      freeShippingThreshold?: number;
      deliveryRulesJson?: string;
      lowStockDefaultThreshold?: number;
    };

    const config = await prisma.storeConfig.upsert({
      where: { id: "default" },
      update: {
        storeName: body.storeName?.trim(),
        supportEmail: body.supportEmail?.trim(),
        supportPhone: body.supportPhone?.trim(),
        currency: body.currency?.trim().toUpperCase(),
        currencySymbol: body.currencySymbol?.trim(),
        defaultDeliveryFee:
          body.defaultDeliveryFee !== undefined
            ? Number(body.defaultDeliveryFee)
            : undefined,
        freeShippingThreshold:
          body.freeShippingThreshold !== undefined
            ? Number(body.freeShippingThreshold)
            : undefined,
        deliveryRulesJson: body.deliveryRulesJson,
        lowStockDefaultThreshold:
          body.lowStockDefaultThreshold !== undefined
            ? Number(body.lowStockDefaultThreshold)
            : undefined,
      },
      create: {
        id: "default",
        storeName: body.storeName?.trim() || "KANTO LUXURY WEARS",
        supportEmail: body.supportEmail?.trim() || "concierge@kantowears.com",
        supportPhone: body.supportPhone?.trim() || "+234 800 526 8600",
        currency: body.currency?.trim().toUpperCase() || "USD",
        currencySymbol: body.currencySymbol?.trim() || "$",
        defaultDeliveryFee: Number(body.defaultDeliveryFee ?? 15),
        freeShippingThreshold: Number(body.freeShippingThreshold ?? 120),
        deliveryRulesJson: body.deliveryRulesJson || "[]",
        lowStockDefaultThreshold: Number(body.lowStockDefaultThreshold ?? 5),
      },
    });

    return NextResponse.json({ config });
  } catch (err) {
    console.error("[PATCH /api/admin/settings]", err);
    return NextResponse.json(
      { error: "Failed to save store settings" },
      { status: 400 }
    );
  }
}
