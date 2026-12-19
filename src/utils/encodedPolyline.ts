export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

/** Decode a Google encoded polyline without inventing or rounding route points. */
export function decodeEncodedPolyline(value: string): RouteCoordinate[] {
  if (!value || value.length > 16384) return [];

  const points: RouteCoordinate[] = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  const readDelta = (): number | null => {
    let result = 0;
    let shift = 0;
    while (index < value.length && shift <= 30) {
      const chunk = value.charCodeAt(index++) - 63;
      if (chunk < 0 || chunk > 63) return null;
      result |= (chunk & 0x1f) << shift;
      if (chunk < 0x20) return (result & 1) ? ~(result >> 1) : result >> 1;
      shift += 5;
    }
    return null;
  };

  while (index < value.length) {
    const latDelta = readDelta();
    const lngDelta = readDelta();
    if (latDelta === null || lngDelta === null) return [];
    latitude += latDelta;
    longitude += lngDelta;
    const point = { latitude: latitude / 1e5, longitude: longitude / 1e5 };
    if (
      !Number.isFinite(point.latitude) || point.latitude < -90 || point.latitude > 90 ||
      !Number.isFinite(point.longitude) || point.longitude < -180 || point.longitude > 180
    ) return [];
    points.push(point);
  }
  return points.length >= 2 ? points : [];
}

export function formatRouteDistance(meters: number): string | null {
  if (!Number.isFinite(meters) || meters < 0) return null;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatRouteEta(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) return null;
  const minutes = Math.max(1, Math.round(seconds / 60));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}
