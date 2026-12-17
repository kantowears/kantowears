import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rankBusParksByLocation } from "@/lib/bus-parks";
import {
  NIGERIA_LOCATIONS_BY_STATE,
  NIGERIA_STATES,
} from "@/data/nigeria-locations";

export async function GET(request: NextRequest) {
  try {
    const latParam = request.nextUrl.searchParams.get("lat");
    const lngParam = request.nextUrl.searchParams.get("lng");
    const stateParam = request.nextUrl.searchParams.get("state")?.trim();
    const cityParam = request.nextUrl.searchParams.get("city")?.trim();

    const parks = await prisma.busPark.findMany({
      where: {
        isActive: true,
        isApproved: true,
      },
    });

    const lat = latParam !== null ? Number(latParam) : NaN;
    const lng = lngParam !== null ? Number(lngParam) : NaN;
    const coords =
      Number.isFinite(lat) && Number.isFinite(lng)
        ? { latitude: lat, longitude: lng }
        : null;

    let ranked = rankBusParksByLocation(parks, coords);

    if (stateParam) {
      ranked = ranked.filter(
        (p) => p.state.toLowerCase() === stateParam.toLowerCase()
      );
    }
    if (cityParam) {
      ranked = ranked.filter(
        (p) => p.city.toLowerCase() === cityParam.toLowerCase()
      );
    }

    const states = Array.from(
      new Set([...NIGERIA_STATES, ...parks.map((p) => p.state)])
    ).sort((a, b) => a.localeCompare(b));

    const citiesByState: Record<string, string[]> = {};
    for (const state of states) {
      citiesByState[state] = [...(NIGERIA_LOCATIONS_BY_STATE[state] ?? [])];
    }
    for (const p of parks) {
      if (!citiesByState[p.state]) {
        citiesByState[p.state] = [];
      }
      if (!citiesByState[p.state].includes(p.city)) {
        citiesByState[p.state].push(p.city);
      }
    }
    for (const key of Object.keys(citiesByState)) {
      citiesByState[key].sort((a, b) => a.localeCompare(b));
    }

    return NextResponse.json({
      busParks: ranked,
      states,
      citiesByState,
    });
  } catch (error) {
    console.error("[GET /api/bus-parks]", error);
    return NextResponse.json(
      { error: "Failed to load bus parks" },
      { status: 500 }
    );
  }
}
