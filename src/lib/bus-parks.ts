export interface BusParkRecord {
  id: string;
  name: string;
  state: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  contactInfo: string | null;
  pickupInstructions: string;
  transportCharge: number;
  isActive: boolean;
  isApproved: boolean;
}

export interface BusParkWithDistance extends BusParkRecord {
  distanceKm: number | null;
}

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates great-circle distance in kilometers between two lat/lng coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

/**
 * Filters to active, approved bus parks and sorts by proximity when coordinates are provided.
 */
export function rankBusParksByLocation(
  parks: BusParkRecord[],
  coords?: { latitude: number; longitude: number } | null
): BusParkWithDistance[] {
  const eligible = parks.filter((p) => p.isActive && p.isApproved);

  if (
    coords &&
    Number.isFinite(coords.latitude) &&
    Number.isFinite(coords.longitude)
  ) {
    return eligible
      .map((park) => ({
        ...park,
        distanceKm: calculateDistanceKm(
          coords.latitude,
          coords.longitude,
          park.latitude,
          park.longitude
        ),
      }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }

  return eligible
    .map((park) => ({ ...park, distanceKm: null }))
    .sort((a, b) => {
      const stateCmp = a.state.localeCompare(b.state);
      if (stateCmp !== 0) return stateCmp;
      const cityCmp = a.city.localeCompare(b.city);
      if (cityCmp !== 0) return cityCmp;
      return a.name.localeCompare(b.name);
    });
}
