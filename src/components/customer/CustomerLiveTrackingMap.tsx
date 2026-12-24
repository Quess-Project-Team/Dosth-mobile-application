import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LatLng } from 'react-native-maps';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, BORDER_RADIUS } from '../../constants/theme';
import HelperMap from '../maps/HelperMap';

interface Props {
  customerLocation: LatLng | null;
  helperLocation: LatLng | null;
  height: number;
}

interface NativeMapProps {
  customerLocation: LatLng;
  helperLocation: LatLng | null;
  onRecenterReady: (recenter: () => void) => void;
}

function NativeTrackingMap({ customerLocation, helperLocation, onRecenterReady }: NativeMapProps) {
  // react-native-maps is native-only; load it only on Android/iOS.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const maps = require('react-native-maps') as typeof import('react-native-maps');
  const mapRef = useRef<InstanceType<typeof maps.default>>(null);
  const mapReadyRef = useRef(false);
  const fittedBothRef = useRef(false);
  const coordinates = useMemo(
    () => helperLocation ? [customerLocation, helperLocation] : [customerLocation],
    [customerLocation, helperLocation],
  );
  const recenter = useCallback(() => {
    if (coordinates.length > 1) {
      mapRef.current?.fitToCoordinates(coordinates, {
        edgePadding: { top: 64, right: 42, bottom: 54, left: 42 },
        animated: true,
      });
    } else {
      mapRef.current?.animateToRegion({
        ...customerLocation,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }, 300);
    }
  }, [coordinates, customerLocation]);

  useEffect(() => {
    onRecenterReady(recenter);
    if (mapReadyRef.current && helperLocation && !fittedBothRef.current) {
      fittedBothRef.current = true;
      recenter();
    }
    return () => onRecenterReady(() => undefined);
  }, [helperLocation, onRecenterReady, recenter]);

  return (
    <maps.default
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      provider={Platform.OS === 'android' ? maps.PROVIDER_GOOGLE : undefined}
      initialRegion={{ ...customerLocation, latitudeDelta: 0.025, longitudeDelta: 0.025 }}
      onMapReady={() => {
        mapReadyRef.current = true;
        if (helperLocation) fittedBothRef.current = true;
        onRecenterReady(recenter);
        recenter();
      }}
      loadingEnabled
      moveOnMarkerPress={false}
    >
      <maps.Marker coordinate={customerLocation} title="Your booking location" pinColor="#e35d5b" />
      {helperLocation ? <maps.Marker coordinate={helperLocation} title="Assigned Helper" pinColor="#2878d0" /> : null}
    </maps.default>
  );
}

export default function CustomerLiveTrackingMap({ customerLocation, helperLocation, height }: Props) {
  const recenterRef = useRef<(() => void) | null>(null);
  const [webMapActive, setWebMapActive] = useState(false);
  const onRecenterReady = useCallback((recenter: () => void) => { recenterRef.current = recenter; }, []);
  const showOverlay = Boolean(customerLocation) && (Platform.OS !== 'web' || webMapActive);

  return (
    <View style={[styles.container, { height }]}>
      {customerLocation && Platform.OS !== 'web' ? (
        <NativeTrackingMap
          customerLocation={customerLocation}
          helperLocation={helperLocation}
          onRecenterReady={onRecenterReady}
        />
      ) : Platform.OS === 'web' ? (
        <HelperMap
          customerLocation={customerLocation}
          helperLocation={helperLocation}
          height={height}
          customerTitle="Your booking location"
          helperTitle="Assigned Helper"
          onRecenterReady={onRecenterReady}
          locationAvailable={Boolean(customerLocation)}
          unavailableMessage="Booking location is unavailable."
          onAvailabilityChange={setWebMapActive}
        />
      ) : (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>Booking location is unavailable.</Text>
        </View>
      )}
      {showOverlay ? (
        <>
          <View pointerEvents="none" style={styles.mapLegend}>
            <Text style={styles.customerLegend}>● Booking location</Text>
            {helperLocation ? <Text style={styles.helperLegend}>● Helper</Text> : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Recenter live tracking map"
            onPress={() => recenterRef.current?.()}
            style={styles.recenterButton}
          >
            <Text style={styles.recenterText}>Recenter</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', position: 'relative', overflow: 'hidden', backgroundColor: '#eaf1ed' },
  fallback: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.lg, gap: SPACING.sm },
  fallbackTitle: { color: COLORS.textSecondary, textAlign: 'center', fontSize: FONT_SIZE.sm },
  mapLegend: { position: 'absolute', bottom: SPACING.sm, left: SPACING.sm, padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, backgroundColor: 'rgba(255,255,255,0.94)', gap: 4 },
  customerLegend: { color: '#c74745', fontWeight: FONT_WEIGHT.semibold, fontSize: FONT_SIZE.xs },
  helperLegend: { color: '#2878d0', fontWeight: FONT_WEIGHT.semibold, fontSize: FONT_SIZE.xs },
  recenterButton: { position: 'absolute', top: SPACING.sm, right: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.full, backgroundColor: COLORS.white, elevation: 3 },
  recenterText: { color: COLORS.primary, fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold },
});
