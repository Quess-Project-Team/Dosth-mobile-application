import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';

const GRID_COLOR = '#E6E4DC';
const MAP_BACKGROUND = '#F4F2EC';
const PRIMARY = COLORS.primary;

const GRID_COLUMNS = 8;

type LocationPreviewProps = {
  mode?: 'online' | 'navigation';
};

export default function LocationPreview({
  mode = 'online',
}: LocationPreviewProps) {
  const { width } = useWindowDimensions();

  const mapHeight = width * 1.05;
  const cellSize = width / GRID_COLUMNS;
  const gridRows = Math.ceil(mapHeight / cellSize);

  const outerSize = width * 0.86;
  const innerSize = width * 0.49;
  const markerSize = 24;

  // Ripple animations
  const rippleOne = useRef(new Animated.Value(0)).current;
  const rippleTwo = useRef(new Animated.Value(0)).current;

  // Navigation animations
  const routeProgress = useRef(new Animated.Value(0)).current;
  const helperPulse = useRef(new Animated.Value(0)).current;
  const destinationPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (mode === 'online') {
      const createRipple = (value: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(value, {
              toValue: 1,
              duration: 2400,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        );

      const rippleAnimationOne = createRipple(rippleOne, 0);
      const rippleAnimationTwo = createRipple(rippleTwo, 1200);

      rippleAnimationOne.start();
      rippleAnimationTwo.start();

      return () => {
        rippleAnimationOne.stop();
        rippleAnimationTwo.stop();
      };
    }

    // Navigation mode
    routeProgress.setValue(0);
    helperPulse.setValue(0);
    destinationPulse.setValue(0);

    const routeAnimation = Animated.timing(routeProgress, {
      toValue: 1,
      duration: 1600,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    });

    const helperAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(helperPulse, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(helperPulse, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const destinationAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(destinationPulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(destinationPulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    routeAnimation.start();
    helperAnimation.start();
    destinationAnimation.start();

    return () => {
      routeAnimation.stop();
      helperAnimation.stop();
      destinationAnimation.stop();
    };
  }, [
    mode,
    rippleOne,
    rippleTwo,
    routeProgress,
    helperPulse,
    destinationPulse,
  ]);

  // Ripple interpolation
  const rippleScaleOne = rippleOne.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 1.8],
  });

  const rippleScaleTwo = rippleTwo.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 1.8],
  });

  const rippleOpacityOne = rippleOne.interpolate({
    inputRange: [0, 0.1, 1],
    outputRange: [0, 0.35, 0],
  });

  const rippleOpacityTwo = rippleTwo.interpolate({
    inputRange: [0, 0.1, 1],
    outputRange: [0, 0.35, 0],
  });

  // Navigation interpolation
  const horizontalWidth = routeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '44%'],
  });

  const verticalHeight = routeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '22%'],
  });

  const helperScale = helperPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const helperHaloScale = helperPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.8],
  });

  const helperHaloOpacity = helperPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0],
  });

  const destinationScale = destinationPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  const destinationHaloScale = destinationPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.8],
  });

  const destinationHaloOpacity = destinationPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0],
  });

  return (
    <View style={[styles.container, { height: mapHeight }]}>
      {/* Background grid */}
      <View style={styles.grid}>
        {Array.from({ length: gridRows }).map((_, row) => (
          <View key={`row-${row}`} style={styles.gridRow}>
            {Array.from({ length: GRID_COLUMNS }).map((_, col) => (
              <View
                key={`cell-${row}-${col}`}
                style={[
                  styles.gridCell,
                  {
                    width: cellSize,
                    height: cellSize,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {mode === 'navigation' ? (
        <View style={styles.navigationLayer}>
          {/* Animated route */}
          <Animated.View
            style={[
              styles.horizontalRoute,
              { width: horizontalWidth },
            ]}
          />

          <Animated.View
            style={[
              styles.verticalRoute,
              { height: verticalHeight },
            ]}
          />

          {/* Helper ripple */}
          <Animated.View
            style={[
              styles.helperHalo,
              {
                transform: [{ scale: helperHaloScale }],
                opacity: helperHaloOpacity,
              },
            ]}
          />

          {/* Helper marker */}
          <Animated.View
            style={[
              styles.helperMarker,
              { transform: [{ scale: helperScale }] },
            ]}
          >
            <View style={styles.helperMarkerDot} />
          </Animated.View>

          {/* Destination ripple */}
          <Animated.View
            style={[
              styles.destinationHalo,
              {
                transform: [{ scale: destinationHaloScale }],
                opacity: destinationHaloOpacity,
              },
            ]}
          />

          {/* Destination */}
          <Animated.View
            style={[
              styles.destinationMarker,
              { transform: [{ scale: destinationScale }] },
            ]}
          >
            <View style={styles.destinationMarkerDot} />
          </Animated.View>
        </View>
      ) : (
        <View style={styles.locationArea}>
          {/* Ripple ring 1 */}
          <Animated.View
            style={[
              styles.ripple,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                opacity: rippleOpacityOne,
                transform: [{ scale: rippleScaleOne }],
              },
            ]}
          />

          {/* Ripple ring 2 */}
          <Animated.View
            style={[
              styles.ripple,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                opacity: rippleOpacityTwo,
                transform: [{ scale: rippleScaleTwo }],
              },
            ]}
          />

          {/* Static coverage circle */}
          <View
            style={[
              styles.outerCircle,
              {
                width: outerSize,
                height: outerSize,
                borderRadius: outerSize / 2,
              },
            ]}
          >
            <View
              style={[
                styles.innerCircle,
                {
                  width: innerSize,
                  height: innerSize,
                  borderRadius: innerSize / 2,
                },
              ]}
            />

            {/* Fixed center marker */}
            <View
              style={[
                styles.marker,
                {
                  width: markerSize,
                  height: markerSize,
                  borderRadius: markerSize / 2,
                },
              ]}
            >
              <View style={styles.markerDot} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: MAP_BACKGROUND,
    overflow: 'hidden',
    position: 'relative',
  },

  grid: {
    ...StyleSheet.absoluteFill,
  },

  gridRow: {
    flexDirection: 'row',
  },

  gridCell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: GRID_COLOR,
  },

  // Online location
  locationArea: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ripple: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  outerCircle: {
    borderWidth: 1.5,
    borderColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerCircle: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: COLORS.primaryMuted,
  },

  marker: {
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    alignItems: 'center',
    justifyContent: 'center',
  },

  markerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },

  // Navigation
  navigationLayer: {
    ...StyleSheet.absoluteFill,
  },

  horizontalRoute: {
    position: 'absolute',
    left: '23%',
    top: '44%',
    height: 4,
    backgroundColor: COLORS.primaryMuted,
    borderRadius: 4,
  },

  verticalRoute: {
    position: 'absolute',
    left: '23%',
    top: '44%',
    width: 4,
    backgroundColor: COLORS.primaryMuted,
    borderBottomLeftRadius: 4,
  },

  helperHalo: {
    position: 'absolute',
    left: '20.5%',
    top: '64%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },

  helperMarker: {
    position: 'absolute',
    left: '20.5%',
    top: '64%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primaryDark,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  helperMarkerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },

  destinationHalo: {
    position: 'absolute',
    left: '65%',
    top: '40%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },

  destinationMarker: {
    position: 'absolute',
    left: '65%',
    top: '40%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  destinationMarkerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
});