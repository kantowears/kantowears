import { NextResponse } from "next/server";
import { getStoreConfig } from "@/lib/store-data";

export async function GET() {
  try {
    const config = await getStoreConfig();
    let deliveryRules: Array<{ state: string; fee: number }> = [];
    try {
      deliveryRules = JSON.parse(config.deliveryRulesJson);
    } catch {
      deliveryRules = [];
    }
    return NextResponse.json({
      storeName: config.storeName,
      supportEmail: config.supportEmail,
      supportPhone: config.supportPhone,
      currency: config.currency,
      currencySymbol: config.currencySymbol,
      defaultDeliveryFee: config.defaultDeliveryFee,
      freeShippingThreshold: config.freeShippingThreshold,
      deliveryRules,
    });
  } catch (error) {
    console.error("[GET /api/store/config]", error);
    return NextResponse.json(
      { error: "Failed to load store config" },
      { status: 500 }
    );
  }
}
