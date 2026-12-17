import { NextRequest, NextResponse } from "next/server";
import { detectCountryFromHeaders } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const country = detectCountryFromHeaders(request.headers);

  return NextResponse.json(
    { country, currency: "NGN" as const },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
