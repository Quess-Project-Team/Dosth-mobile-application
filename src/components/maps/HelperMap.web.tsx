import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import { COLORS, FONT_SIZE, SPACING } from '../../constants/theme';
import type { HelperMapProps, MapCoordinate } from './HelperMap.types';

const DEFAULT_CUSTOMER_PIN = '#e35d5b';
const DEFAULT_HELPER_PIN = '#2878d0';
const DEFAULT_POLYLINE_COLOR = '#1f6f54';

interface GoogleMapsNamespace {
  maps?: {
    Polyline?: new (opts: {
      path: Array<{ lat: number; lng: number }>;
      geodesic?: boolean;
      strokeColor?: string;
      strokeOpacity?: number;
      strokeWeight?: number;
    }) => { setMap: (map: unknown) => void };
    LatLngBounds?: new () => {
      extend: (latLng: { lat: number; lng: number }) => void;
    };
  };
}

function getGoogleMapsApi(): GoogleMapsNamespace['maps'] | undefined {
  return (globalThis as { google?: GoogleMapsNamespace }).google?.maps;
}

function isValidCoordinate(coord: MapCoordinate | null | undefined): coord is MapCoordinate {
  return (
    coord !== null &&
    coord !== undefined &&
    Number.isFinite(coord.latitude) &&
    Number.isFinite(coord.longitude) &&
    coord.latitude >= -90 &&
    coord.latitude <= 90 &&
    coord.longitude >= -180 &&
    coord.longitude <= 180
  );
}

function getGoogleMapsErrorMessage(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : '';
  const normalized = raw.toLowerCase();

  if (normalized.includes('referer') || normalized.includes('notallowed')) {
    return 'Google Maps cannot load on this origin due to API key referrer restrictions.';
  }
  if (normalized.includes('quota') || normalized.includes('overquerylimit')) {
    return 'Google Maps quota has been reached. Booking actions remain available.';
  }
  if (normalized.includes('invalidkey') || normalized.includes('api key')) {
    return 'Google Maps could not be initialized with the configured web API key.';
  }
  return 'Interactive map could not be loaded right now. Booking details and actions remain available.';
}

interface WebRoutePolylineProps {
  routeCoordinates: MapCoordinate[];
  strokeColor: string;
}

function WebRoutePolyline({ routeCoordinates, strokeColor }: WebRoutePolylineProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || routeCoordinates.length < 2) return;
    const PolylineCtor = getGoogleMapsApi()?.Polyline;
    if (!PolylineCtor) return;

    const polyline = new PolylineCtor({
      path: routeCoordinates.map((point) => ({
        lat: point.latitude,
        lng: point.longitude,
      })),
      geodesic: true,
      strokeColor,
      strokeOpacity: 0.9,
      strokeWeight: 5,
    });

    polyline.setMap(map);
    return () => {
      polyline.setMap(null);
    };
  }, [map, routeCoordinates, strokeColor]);

  return null;
}

interface MapCameraControllerProps {
  customerLocation: MapCoordinate | null;
  helperLocation: MapCoordinate | null;
  routeCoordinates: MapCoordinate[];
  onRecenterReady?: (recenter: () => void) => void;
}

function MapCameraController({
  customerLocation,
  helperLocation,
  routeCoordinates,
  onRecenterReady,
}: MapCameraControllerProps) {
  const map = useMap();
  const hasInitialFitRef = useRef(false);
  const hasFittedBothRef = useRef(false);

  const customerLat = customerLocation?.latitude ?? null;
  const customerLng = customerLocation?.longitude ?? null;
  const helperLat = helperLocation?.latitude ?? null;
  const helperLng = helperLocation?.longitude ?? null;

  const fitMap = useCallback(() => {
    if (!map) return;

    const points: MapCoordinate[] = [
      ...(routeCoordinates.length >= 2 ? routeCoordinates : []),
      ...(customerLat !== null && customerLng !== null
        ? [{ latitude: customerLat, longitude: customerLng }]
        : []),
      ...(helperLat !== null && helperLng !== null
        ? [{ latitude: helperLat, longitude: helperLng }]
        : []),
    ];

    const LatLngBoundsCtor = getGoogleMapsApi()?.LatLngBounds;
    if (points.length >= 2 && LatLngBoundsCtor) {
      const bounds = new LatLngBoundsCtor();
      for (const point of points) {
        bounds.extend({ lat: point.latitude, lng: point.longitude });
      }
      map.fitBounds(bounds, { top: 48, right: 40, bottom: 52, left: 40 });
      return;
    }

    if (points.length === 1) {
      map.panTo({ lat: points[0].latitude, lng: points[0].longitude });
      map.setZoom(15);
    }
  }, [map, routeCoordinates, customerLat, customerLng, helperLat, helperLng]);

  useEffect(() => {
    if (!map) return;
    onRecenterReady?.(fitMap);

    if (!hasInitialFitRef.current) {
      hasInitialFitRef.current = true;
      if (customerLat !== null && helperLat !== null) {
        hasFittedBothRef.current = true;
      }
      fitMap();
    } else if (!hasFittedBothRef.current && customerLat !== null && helperLat !== null) {
      hasFittedBothRef.current = true;
      fitMap();
    }

    return () => {
      onRecenterReady?.(() => undefined);
    };
  }, [map, fitMap, onRecenterReady, customerLat, helperLat]);

  return null;
}

export default function HelperMap({
  customerLocation,
  helperLocation,
  routeCoordinates,
  height,
  customerTitle = 'Booking location',
  helperTitle = 'Assigned Helper',
  onRecenterReady,
  locationAvailable = true,
  unavailableMessage,
  polylineColor = DEFAULT_POLYLINE_COLOR,
  customerPinColor = DEFAULT_CUSTOMER_PIN,
  helperPinColor = DEFAULT_HELPER_PIN,
  onAvailabilityChange,
}: HelperMapProps) {
  const apiKey = (process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY || '').trim();
  const mapId = (process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID || '').trim() || 'DEMO_MAP_ID';
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);

  const validCustomer = isValidCoordinate(customerLocation) ? customerLocation : null;
  const validHelper = isValidCoordinate(helperLocation) ? helperLocation : null;
  const validRoute = useMemo(
    () => (routeCoordinates ?? []).filter(isValidCoordinate),
    [routeCoordinates],
  );

  const hasAnyCoordinate = validCustomer !== null || validHelper !== null;
  const canRenderMap = Boolean(apiKey) && locationAvailable && hasAnyCoordinate && !mapLoadError;

  const initialCenterRef = useRef<{ lat: number; lng: number } | null>(null);
  if (initialCenterRef.current === null && (validCustomer || validHelper)) {
    const seed = validCustomer ?? validHelper;
    if (seed) {
      initialCenterRef.current = { lat: seed.latitude, lng: seed.longitude };
    }
  }

  useEffect(() => {
    onAvailabilityChange?.(canRenderMap);
    if (!canRenderMap) {
      onRecenterReady?.(() => undefined);
    }
  }, [canRenderMap, onAvailabilityChange, onRecenterReady]);

  useEffect(() => {
    if (!apiKey || typeof window === 'undefined') return;
    const win = window as Window & { gm_authFailure?: () => void };
    const previousHandler = win.gm_authFailure;
    win.gm_authFailure = () => {
      setMapLoadError(
        'Google Maps authentication failed for this web key or origin. Booking actions remain available.',
      );
    };
    return () => {
      if (previousHandler) {
        win.gm_authFailure = previousHandler;
      } else {
        delete win.gm_authFailure;
      }
    };
  }, [apiKey]);

  const handleApiError = useCallback((error: unknown) => {
    setMapLoadError(getGoogleMapsErrorMessage(error));
  }, []);

  if (!apiKey) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackTitle}>Google Maps web key is not configured.</Text>
        <Text style={styles.fallbackSubtitle}>
          Set EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY to display the interactive map on web.
        </Text>
      </View>
    );
  }

  if (!locationAvailable || !hasAnyCoordinate || !initialCenterRef.current) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackTitle}>
          {unavailableMessage || 'Location coordinates are not available yet.'}
        </Text>
      </View>
    );
  }

  if (mapLoadError) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackTitle}>{mapLoadError}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <APIProvider apiKey={apiKey} onError={handleApiError}>
        <GoogleMap
          mapId={mapId}
          defaultCenter={initialCenterRef.current}
          defaultZoom={14}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          style={{ width: '100%', height: '100%' }}
        >
          <MapCameraController
            customerLocation={validCustomer}
            helperLocation={validHelper}
            routeCoordinates={validRoute}
            onRecenterReady={onRecenterReady}
          />
          {validRoute.length >= 2 ? (
            <WebRoutePolyline routeCoordinates={validRoute} strokeColor={polylineColor} />
          ) : null}
          {validCustomer ? (
            <AdvancedMarker
              position={{ lat: validCustomer.latitude, lng: validCustomer.longitude }}
              title={customerTitle}
            >
              <Pin
                background={customerPinColor}
                borderColor="#ffffff"
                glyphColor="#ffffff"
              />
            </AdvancedMarker>
          ) : null}
          {validHelper ? (
            <AdvancedMarker
              position={{ lat: validHelper.latitude, lng: validHelper.longitude }}
              title={helperTitle}
            >
              <Pin
                background={helperPinColor}
                borderColor="#ffffff"
                glyphColor="#ffffff"
              />
            </AdvancedMarker>
          ) : null}
        </GoogleMap>
      </APIProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#eaf1ed',
  },
  fallback: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.xs,
    backgroundColor: '#eaf1ed',
  },
  fallbackTitle: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: FONT_SIZE.sm,
  },
  fallbackSubtitle: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: FONT_SIZE.xs,
  },
});
