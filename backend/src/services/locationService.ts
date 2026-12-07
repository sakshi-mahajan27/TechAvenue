import type {
  ReverseGeocodeAddress,
  ReverseGeocodeData,
} from "@techavenue/shared";
import { AppError } from "../utils/AppError.js";

// Proxies OpenStreetMap Nominatim reverse geocoding with User-Agent identification,
// 24h rounded-coordinate caching, per-user rate limits, and global 1 req/s upstream spacing.
const NOMINATIM_ENDPOINT = "https://nominatim.openstreetmap.org/reverse";
const NOMINATIM_USER_AGENT =
  "TechAvenue-MiniStore/1.0 (Assessment Project; Node.js)";
const OSM_ATTRIBUTION = "Data © OpenStreetMap contributors";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const USER_RATE_WINDOW_MS = 60 * 1000;
const MAX_USER_REQUESTS_PER_WINDOW = 10;
const MIN_UPSTREAM_INTERVAL_MS = 1050;
const REQUEST_TIMEOUT_MS = 8000;

interface CacheEntry {
  data: ReverseGeocodeData;
  expiresAt: number;
}

interface NominatimResponse {
  display_name?: string;
  error?: string;
  address?: {
    house_number?: string;
    road?: string;
    pedestrian?: string;
    neighbourhood?: string;
    suburb?: string;
    residential?: string;
    city_district?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state_district?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
}

const geocodeCache = new Map<string, CacheEntry>();
const userRequestTimestamps = new Map<string, number[]>();
let upstreamQueue: Promise<void> = Promise.resolve();
let lastUpstreamCallAt = 0;

function enforceUserRateLimit(userId: string): void {
  const now = Date.now();
  const recent = (userRequestTimestamps.get(userId) ?? []).filter(
    (ts) => now - ts < USER_RATE_WINDOW_MS
  );

  if (recent.length >= MAX_USER_REQUESTS_PER_WINDOW) {
    throw new AppError(
      "Too many location requests. Please wait a minute or enter your address manually.",
      429
    );
  }

  recent.push(now);
  userRequestTimestamps.set(userId, recent);
}

function getCachedLocation(cacheKey: string): ReverseGeocodeData | undefined {
  const entry = geocodeCache.get(cacheKey);
  if (!entry) {
    return undefined;
  }

  if (Date.now() > entry.expiresAt) {
    geocodeCache.delete(cacheKey);
    return undefined;
  }

  return entry.data;
}

// Evict the oldest cached entry when capacity reaches MAX_CACHE_ENTRIES (FIFO bound)
function setCachedLocation(cacheKey: string, data: ReverseGeocodeData): void {
  if (geocodeCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = geocodeCache.keys().next().value;
    if (oldestKey) {
      geocodeCache.delete(oldestKey);
    }
  }

  geocodeCache.set(cacheKey, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

// Serialize upstream Nominatim requests globally to satisfy OpenStreetMap's 1 req/s policy
async function scheduleUpstreamFetch<T>(fn: () => Promise<T>): Promise<T> {
  const previous = upstreamQueue;
  let releaseQueue: () => void = () => {};
  upstreamQueue = new Promise<void>((resolve) => {
    releaseQueue = resolve;
  });

  await previous;

  try {
    const elapsed = Date.now() - lastUpstreamCallAt;
    if (elapsed < MIN_UPSTREAM_INTERVAL_MS) {
      await new Promise((resolve) =>
        setTimeout(resolve, MIN_UPSTREAM_INTERVAL_MS - elapsed)
      );
    }
    lastUpstreamCallAt = Date.now();
    return await fn();
  } finally {
    releaseQueue();
  }
}

function pickFirstNonEmpty(...candidates: Array<string | undefined>): string | undefined {
  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return undefined;
}

function normalizeNominatimPayload(
  payload: NominatimResponse
): ReverseGeocodeAddress {
  const raw = payload.address ?? {};
  const countryCode = raw.country_code?.trim().toLowerCase();
  const withinIndia = countryCode === "in";

  const streetPart = [raw.house_number?.trim(), (raw.road ?? raw.pedestrian)?.trim()]
    .filter(Boolean)
    .join(", ");
  const areaPart = pickFirstNonEmpty(
    raw.neighbourhood,
    raw.suburb,
    raw.residential,
    raw.city_district
  );

  const addressLine1 = pickFirstNonEmpty(streetPart, areaPart);
  const addressLine2 =
    areaPart && addressLine1 && areaPart !== addressLine1
      ? areaPart
      : undefined;

  const city = pickFirstNonEmpty(
    raw.city,
    raw.town,
    raw.village,
    raw.municipality,
    raw.state_district,
    raw.county
  );

  const state = pickFirstNonEmpty(raw.state);
  // Discard malformed or non-6-digit Indian PIN codes so UI form validation stays clean
  const rawPostal = raw.postcode?.replace(/\s+/g, "").trim();
  const postalCode =
    rawPostal && (!withinIndia || /^[1-9]\d{5}$/.test(rawPostal))
      ? rawPostal
      : undefined;

  const country = withinIndia ? "India" : pickFirstNonEmpty(raw.country);

  return {
    ...(addressLine1 ? { addressLine1 } : {}),
    ...(addressLine2 ? { addressLine2 } : {}),
    ...(city ? { city } : {}),
    ...(state ? { state } : {}),
    ...(postalCode ? { postalCode } : {}),
    ...(country ? { country } : {}),
    ...(countryCode ? { countryCode } : {}),
    ...(payload.display_name ? { displayName: payload.display_name } : {}),
    withinIndia,
  };
}

/**
 * Resolves coordinates to a normalized address, checking rate limit and cache before calling Nominatim.
 */
export async function reverseGeocodeCoordinates(
  userId: string,
  lat: number,
  lon: number
): Promise<ReverseGeocodeData> {
  enforceUserRateLimit(userId);

  // Round coordinates to ~11m precision to maximize cache hits for nearby requests
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const cached = getCachedLocation(cacheKey);
  if (cached) {
    return cached;
  }

  const url = new URL(NOMINATIM_ENDPOINT);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lon));
  url.searchParams.set("addressdetails", "1");

  const payload = await scheduleUpstreamFetch(async () => {
    let response: globalThis.Response;
    try {
      response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "User-Agent": NOMINATIM_USER_AGENT,
          Accept: "application/json",
          "Accept-Language": "en",
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new AppError(
        "Address lookup service is unavailable. Please enter your address manually.",
        503
      );
    }

    if (!response.ok) {
      throw new AppError(
        "Address lookup service is temporarily unavailable. Please enter your address manually.",
        502
      );
    }

    return (await response.json()) as NominatimResponse;
  });

  if (payload.error) {
    throw new AppError(
      "Could not determine an address for your coordinates. Please enter your address manually.",
      404
    );
  }

  const result: ReverseGeocodeData = {
    address: normalizeNominatimPayload(payload),
    attribution: OSM_ATTRIBUTION,
  };

  setCachedLocation(cacheKey, result);
  return result;
}
