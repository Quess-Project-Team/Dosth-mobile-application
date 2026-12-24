import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZE, SPACING } from '../../constants/theme';
import type { HelperMapProps } from './HelperMap.types';

/**
 * Native fallback placeholder for HelperMap.
 * Android and iOS screens continue using their dedicated react-native-maps views;
 * Metro resolves HelperMap.web.tsx on Expo Web.
 */
export default function HelperMap({
  height,
  unavailableMessage,
  onRecenterReady,
  onAvailabilityChange,
}: HelperMapProps) {
  useEffect(() => {
    onRecenterReady?.(() => undefined);
    onAvailabilityChange?.(false);
    return () => {
      onRecenterReady?.(() => undefined);
    };
  }, [onAvailabilityChange, onRecenterReady]);

  return (
    <View style={[styles.fallback, { height }]}>
      <Text style={styles.fallbackText}>
        {unavailableMessage || 'Map view is unavailable on this platform.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: '#eaf1ed',
  },
  fallbackText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: FONT_SIZE.sm,
  },
});
