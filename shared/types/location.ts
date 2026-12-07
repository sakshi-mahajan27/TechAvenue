// Shared reverse-geocoding response types returned by /api/location/reverse.
export interface ReverseGeocodeAddress {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  displayName?: string;
  withinIndia: boolean;
}

export interface ReverseGeocodeData {
  address: ReverseGeocodeAddress;
  attribution: string;
}
