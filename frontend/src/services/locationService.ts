// Protected reverse-geocoding request helper proxied through Express to Nominatim.
import type { ApiSuccess, ReverseGeocodeData } from "@techavenue/shared";
import { api } from "./api";

export async function reverseGeocode(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<ReverseGeocodeData> {
  const response = await api.get<ApiSuccess<ReverseGeocodeData>>(
    "/location/reverse",
    {
      params: { lat, lon },
      signal,
    }
  );
  return response.data.data;
}
