import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, revalidateStorefront } from "@/lib/admin-api";
import { getStoreConfig } from "@/lib/store-data";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  const config = await getStoreConfig();
  return NextResponse.json({ config });
}

export async function PATCH(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      storeName?: string;
      storeLogoUrl?: string | null;
      supportEmail?: string;
      supportPhone?: string;
      currency?: string;
      currencySymbol?: string;
      defaultDeliveryFee?: number;
      freeShippingThreshold?: number;
      deliveryRulesJson?: string;
      lowStockDefaultThreshold?: number;
      promotionalNote?: string | null;
    };

    const threshold =
      body.lowStockDefaultThreshold !== undefined
        ? Math.max(1, Math.floor(Number(body.lowStockDefaultThreshold)))
        : undefined;

    const config = await prisma.storeConfig.upsert({
      where: { id: "default" },
      update: {
        storeName: body.storeName?.trim(),
        storeLogoUrl:
          body.storeLogoUrl !== undefined
            ? body.storeLogoUrl?.trim() || null
            : undefined,
        supportEmail: body.supportEmail?.trim(),
        supportPhone: body.supportPhone?.trim(),
        currency: body.currency?.trim().toUpperCase(),
        currencySymbol: body.currencySymbol?.trim(),
        defaultDeliveryFee:
          body.defaultDeliveryFee !== undefined
            ? Math.max(0, Number(body.defaultDeliveryFee))
            : undefined,
        freeShippingThreshold:
          body.freeShippingThreshold !== undefined
            ? Math.max(0, Number(body.freeShippingThreshold))
            : undefined,
        deliveryRulesJson: body.deliveryRulesJson,
        lowStockDefaultThreshold: threshold,
        promotionalNote:
          body.promotionalNote !== undefined
            ? body.promotionalNote?.trim() || null
            : undefined,
      },
      create: {
        id: "default",
        storeName: body.storeName?.trim() || "KANTO LUXURY WEARS",
        storeLogoUrl: body.storeLogoUrl?.trim() || null,
        supportEmail: body.supportEmail?.trim() || "support@kantoluxuryfashion.shop",
        supportPhone: body.supportPhone?.trim() || "+234 800 526 8600",
        currency: body.currency?.trim().toUpperCase() || "USD",
        currencySymbol: body.currencySymbol?.trim() || "$",
        defaultDeliveryFee: Number(body.defaultDeliveryFee ?? 15),
        freeShippingThreshold: Number(body.freeShippingThreshold ?? 120),
        deliveryRulesJson: body.deliveryRulesJson || "[]",
        lowStockDefaultThreshold: threshold ?? 10,
        promotionalNote: body.promotionalNote?.trim() || null,
      },
    });

    // Propagate updated default threshold to variations if requested
    if (threshold !== undefined) {
      await prisma.productVariation.updateMany({
        data: { lowStockThreshold: threshold },
      });
    }

    await logAdminActivity({
      admin,
      action: "SETTINGS_UPDATED",
      entityType: "SETTINGS",
      entityId: "default",
      details: `Updated store settings (lowStockThreshold=${config.lowStockDefaultThreshold})`,
    });

    revalidateStorefront();

    return NextResponse.json({ config });
  } catch (err) {
    console.error("[PATCH /api/admin/settings]", err);
    return NextResponse.json(
      { error: "Failed to save store settings" },
      { status: 400 }
    );
  }
}
