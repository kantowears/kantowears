import { NextRequest, NextResponse } from "next/server";
import { getPublishedProducts } from "@/lib/store-data";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const products = await getPublishedProducts({
      categorySlug: sp.get("category") ?? undefined,
      query: sp.get("q") ?? undefined,
      size: sp.get("size") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      inStockOnly: sp.get("inStock") === "true",
      sort: sp.get("sort") ?? undefined,
    });
    return NextResponse.json({ products });
  } catch (error) {
    console.error("[GET /api/store/products]", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
