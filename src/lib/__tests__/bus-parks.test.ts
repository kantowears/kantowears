import { describe, expect, it } from "vitest";
import {
  BusParkRecord,
  calculateDistanceKm,
  rankBusParksByLocation,
} from "@/lib/bus-parks";

const SAMPLE_PARKS: BusParkRecord[] = [
  {
    id: "park-lekki",
    name: "GIGM Lekki",
    state: "Lagos",
    city: "Lekki",
    address: "Plot 4 Admiralty Way",
    latitude: 6.4474,
    longitude: 3.4723,
    contactInfo: "+234 800 111",
    pickupInstructions: "Show ID",
    transportCharge: 5,
    isActive: true,
    isApproved: true,
  },
  {
    id: "park-ikeja",
    name: "ABC Ikeja",
    state: "Lagos",
    city: "Ikeja",
    address: "18 Obafemi Awolowo Way",
    latitude: 6.6018,
    longitude: 3.3515,
    contactInfo: null,
    pickupInstructions: "Show Ref",
    transportCharge: 6.25,
    isActive: true,
    isApproved: true,
  },
  {
    id: "park-inactive",
    name: "Inactive Park",
    state: "Lagos",
    city: "Yaba",
    address: "10 Herbert Macaulay",
    latitude: 6.5095,
    longitude: 3.3711,
    contactInfo: null,
    pickupInstructions: "Closed",
    transportCharge: 4,
    isActive: false,
    isApproved: true,
  },
  {
    id: "park-unapproved",
    name: "Unapproved Park",
    state: "Abuja",
    city: "Utako",
    address: "Plot 112 Utako",
    latitude: 9.0663,
    longitude: 7.4426,
    contactInfo: null,
    pickupInstructions: "Pending",
    transportCharge: 12,
    isActive: true,
    isApproved: false,
  },
];

describe("Bus Park Distance & Ranking", () => {
  it("computes approximate great-circle distance in km", () => {
    const dist = calculateDistanceKm(6.4474, 3.4723, 6.6018, 3.3515);
    expect(dist).toBeGreaterThan(18);
    expect(dist).toBeLessThan(25);
  });

  it("filters out inactive and unapproved bus parks", () => {
    const ranked = rankBusParksByLocation(SAMPLE_PARKS, null);
    expect(ranked.map((p) => p.id)).toEqual(["park-ikeja", "park-lekki"]);
    expect(ranked.every((p) => p.distanceKm === null)).toBe(true);
  });

  it("sorts active approved bus parks by proximity when coordinates are supplied", () => {
    // Near Lekki Phase 1
    const ranked = rankBusParksByLocation(SAMPLE_PARKS, {
      latitude: 6.45,
      longitude: 3.47,
    });
    expect(ranked[0].id).toBe("park-lekki");
    expect(ranked[0].distanceKm).toBeLessThan(1);
    expect(ranked[1].id).toBe("park-ikeja");
    expect(ranked[1].distanceKm).toBeGreaterThan(15);
  });
});
