import { NextRequest, NextResponse } from "next/server";
import { currencyForCountry, detectCountryFromHeaders } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const country = detectCountryFromHeaders(request.headers);
  const currency = currencyForCountry(country);

  return NextResponse.json(
    { country, currency },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
