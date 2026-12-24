import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type MapViewInstance from 'react-native-maps';
import type { LatLng } from 'react-native-maps';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';
import { helperService } from '../../../services/helperService';
import type { HelperBookingRoute } from '../../../types/helper';
import type { RouteCoordinate } from '../../../utils/encodedPolyline';
import { decodeEncodedPolyline, formatRouteDistance, formatRouteEta } from '../../../utils/encodedPolyline';
import { getHelperRouteError } from '../../../utils/helperRouteError';
import HelperMap from '../../maps/HelperMap';

interface Props {
  bookingId: number;
  helperLocation: RouteCoordinate | null;
  customerLocation: RouteCoordinate | null;
}

const MIN_REFRESH_MS = 20 * 60 * 1000;
const ROUTE_REQUEST_HISTORY_MS = 24 * 60 * 60 * 1000;
const routeRequestTimes = new Map<number, number>();
const routeRequestsInFlight = new Set<number>();

interface NativeRouteMapProps {
  helperLocation: RouteCoordinate;
  customerLocation: RouteCoordinate;
  coordinates: LatLng[];
  roadPoints: RouteCoordinate[];
  drawRoadRoute: boolean;
  onRecenterReady: (recenter: () => void) => void;
}

function NativeRouteMap({ helperLocation, customerLocation, coordinates, roadPoints, drawRoadRoute, onRecenterReady }: NativeRouteMapProps) {
  // Load the native-only module only for Android/iOS; its entry point throws on web.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const maps = require('react-native-maps') as typeof import('react-native-maps');
  const mapRef = useRef<MapViewInstance>(null);
  const fitMap = useCallback(() => {
    if (coordinates.length >= 2) {
      mapRef.current?.fitToCoordinates(coordinates, {
        edgePadding: { top: 40, right: 36, bottom: 54, left: 36 },
        animated: true,
      });
    }
  }, [coordinates]);

  useEffect(() => {
    onRecenterReady(fitMap);
    fitMap();
    return () => onRecenterReady(() => undefined);
  }, [fitMap, onRecenterReady]);

  return (
    <View style={styles.map} accessibilityLabel="Geographic route map showing Helper and Customer locations">
      <maps.default
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? maps.PROVIDER_GOOGLE : undefined}
        initialRegion={{
          latitude: (helperLocation.latitude + customerLocation.latitude) / 2,
          longitude: (helperLocation.longitude + customerLocation.longitude) / 2,
          latitudeDelta: 0.025,
          longitudeDelta: 0.025,
        }}
        onMapReady={fitMap}
        loadingEnabled
        moveOnMarkerPress={false}
      >
        <maps.Marker coordinate={helperLocation} title="Your location" pinColor={COLORS.accent} />
        <maps.Marker coordinate={customerLocation} title="Customer location" pinColor={COLORS.primary} />
        {drawRoadRoute ? <maps.Polyline coordinates={roadPoints} strokeColor={COLORS.primary} strokeWidth={5} /> : null}
      </maps.default>
    </View>
  );
}

export default function HelperRouteMap({ bookingId, helperLocation, customerLocation }: Props) {
  const [route, setRoute] = useState<HelperBookingRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const locationMissing = !helperLocation || !customerLocation;

  const fetchRoute = useCallback(async (cancelled: () => boolean) => {
    if (cancelled() || routeRequestsInFlight.has(bookingId)) return;
    const now = Date.now();
    for (const [previousBookingId, requestedAt] of routeRequestTimes) {
      if (now - requestedAt >= ROUTE_REQUEST_HISTORY_MS) routeRequestTimes.delete(previousBookingId);
    }
    const lastRequest = routeRequestTimes.get(bookingId);
    if (lastRequest !== undefined && now - lastRequest < MIN_REFRESH_MS) {
      setError('Route refresh is limited to once every 20 minutes to protect the Maps request budget.');
      return;
    }
    routeRequestsInFlight.add(bookingId);
    routeRequestTimes.set(bookingId, now);
    setLoading(true);
    setError('');
    try {
      const result = await helperService.getRoute(bookingId);
      if (!cancelled()) setRoute(result);
    } catch (requestError: unknown) {
      if (!cancelled()) {
        setRoute(null);
        const response = typeof requestError === 'object' && requestError !== null && 'response' in requestError
          ? (requestError as { response?: { status?: number; data?: { code?: unknown } } }).response
          : undefined;
        const status = response?.status;
        const code = typeof response?.data?.code === 'string' ? response.data.code : undefined;
        console.warn(`[HelperRouteMap] route request failed (${status ?? 'network'})`);
        setError(getHelperRouteError(status, response !== undefined, code));
      }
    } finally {
      routeRequestsInFlight.delete(bookingId);
      if (!cancelled()) setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    if (locationMissing) return;
    let cancelled = false;
    const timer = setTimeout(() => { void fetchRoute(() => cancelled); }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
  // Fetch once when this booking has both endpoints. GPS marker updates are
  // delivered independently through the location API and must not spend a
  // Google Routes request on every position update.
  }, [bookingId, locationMissing, retry, fetchRoute]);

  const roadPoints = useMemo(() => decodeEncodedPolyline(route?.encodedPolyline ?? ''), [route?.encodedPolyline]);
  const coordinates = useMemo<LatLng[]>(() => [
    ...(roadPoints.length >= 2 ? roadPoints : []),
    ...(helperLocation ? [helperLocation] : []),
    ...(customerLocation ? [customerLocation] : []),
  ], [roadPoints, helperLocation, customerLocation]);
  const recenter = useRef<(() => void) | null>(null);
  const setRecenter = useCallback((callback: () => void) => { recenter.current = callback; }, []);

  const distance = formatRouteDistance(route?.distanceMeters ?? Number.NaN);
  const eta = formatRouteEta(route?.durationSeconds ?? null);
  const hasRoadRoute = route?.distanceType === 'ROAD' && roadPoints.length >= 2;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Route to customer</Text>
          <Text style={styles.subtitle}>Assigned booking location</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Recenter route map" onPress={() => recenter.current?.()} style={styles.recenter}>
          <Text style={styles.recenterText}>Recenter</Text>
        </Pressable>
      </View>

      {Platform.OS !== 'web' && helperLocation && customerLocation ? <NativeRouteMap
        helperLocation={helperLocation}
        customerLocation={customerLocation}
        coordinates={coordinates}
        roadPoints={roadPoints}
        drawRoadRoute={hasRoadRoute}
        onRecenterReady={setRecenter}
      /> : Platform.OS === 'web' && (helperLocation || customerLocation) ? (
        <View style={styles.map} accessibilityLabel="Geographic route map showing Helper and Customer locations">
          <HelperMap
            customerLocation={customerLocation}
            helperLocation={helperLocation}
            routeCoordinates={hasRoadRoute ? roadPoints : undefined}
            height={200}
            customerTitle="Customer location"
            helperTitle="Your location"
            customerPinColor={COLORS.primary}
            helperPinColor={COLORS.accent}
            polylineColor={COLORS.primary}
            onRecenterReady={setRecenter}
            locationAvailable={Boolean(helperLocation || customerLocation)}
            unavailableMessage="Map needs your current GPS and the assigned booking location."
          />
        </View>
      ) : (
        <View style={styles.mapFallback}>
          <Text style={styles.fallbackText}>{locationMissing ? 'Map needs your current GPS and the assigned booking location.' : 'The geographic map is available in the installed Android or iOS app.'}</Text>
        </View>
      )}

      <View style={styles.metrics}>
        <Text style={styles.metric}>{distance ?? 'Distance unavailable'}</Text>
        <Text style={styles.metric}>{eta ?? 'ETA unavailable'}</Text>
      </View>
      {route && !hasRoadRoute ? <Text style={styles.note}>{route.distanceType === 'STRAIGHT_LINE' ? 'Only direct distance is available; no road route or ETA is shown.' : 'Road route geometry is unavailable; no route line is shown.'}</Text> : null}
      {error || locationMissing ? <Text style={styles.error}>{error || 'Location is not available yet. Keep location sharing enabled and retry.'}</Text> : null}
      {loading ? <ActivityIndicator accessibilityLabel="Loading route" color={COLORS.primary} style={styles.loader} /> : null}
      <View style={styles.actionsRow}>
        <Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} disabled={loading || locationMissing} style={styles.retry}>
          <Text style={styles.retryText}>{loading ? 'Updating route…' : error ? 'Retry route' : 'Refresh route'}</Text>
        </Pressable>
        {helperLocation && customerLocation ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const origin = `${helperLocation.latitude},${helperLocation.longitude}`;
              const destination = `${customerLocation.latitude},${customerLocation.longitude}`;
              void Linking.openURL(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`);
            }}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Open directions</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  title: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold },
  subtitle: { color: COLORS.textSecondary, fontSize: FONT_SIZE.xs, marginTop: 2 },
  recenter: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs },
  recenterText: { color: COLORS.primary, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
  map: { height: 200, backgroundColor: '#edf4ef', borderRadius: BORDER_RADIUS.md, overflow: 'hidden' },
  mapFallback: { height: 200, backgroundColor: '#edf4ef', borderRadius: BORDER_RADIUS.md, justifyContent: 'center', alignItems: 'center', padding: SPACING.lg },
  fallbackText: { color: COLORS.textSecondary, textAlign: 'center', fontSize: FONT_SIZE.sm },
  metrics: { flexDirection: 'row', gap: SPACING.lg, paddingTop: SPACING.sm },
  metric: { color: COLORS.text, fontWeight: FONT_WEIGHT.semibold, fontSize: FONT_SIZE.sm },
  note: { color: COLORS.textSecondary, fontSize: FONT_SIZE.xs, marginTop: SPACING.xs },
  error: { color: COLORS.error, fontSize: FONT_SIZE.xs, marginTop: SPACING.xs },
  loader: { marginTop: SPACING.sm },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  retry: { alignSelf: 'flex-start', paddingVertical: SPACING.sm, paddingRight: SPACING.sm },
  retryText: { color: COLORS.primary, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
});
