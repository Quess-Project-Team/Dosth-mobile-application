import * as Location from 'expo-location';

import api from './api';

/**
 * A readable address for coordinates: the backend geocoder used by the customer address
 * form first, then the device geocoder. Null when neither can name the place.
 */
export async function getAddressLine(latitude: number, longitude: number): Promise<string | null> {
  try {
    const response = await api.post<{ results?: { formattedAddress?: string }[] }>(
      '/maps/reverse-geocode',
      { latitude, longitude }
    );
    const address = response.data?.results?.find((place) => place.formattedAddress?.trim());
    if (address?.formattedAddress) return address.formattedAddress.trim();
  } catch {
    // Fall through to the device geocoder.
  }
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    const parts = [place?.name, place?.street, place?.district, place?.city, place?.postalCode];
    const line = [...new Set(parts.filter(Boolean))].join(', ');
    return line || null;
  } catch {
    return null;
  }
}
