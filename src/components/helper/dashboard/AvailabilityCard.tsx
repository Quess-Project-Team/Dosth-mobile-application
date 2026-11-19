import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

import AppButton from '../../common/AppButton';

interface AvailabilityCardProps {
  isOnline: boolean;
  onToggle: (value: boolean) => void;
}

export default function AvailabilityCard({
  isOnline,
  onToggle,
}: AvailabilityCardProps) {
  const thumbPosition = useRef(
    new Animated.Value(isOnline ? 25 : 0),
  ).current;

  const pulseOpacity = useRef(
    new Animated.Value(isOnline ? 1 : 0.5),
  ).current;

  const pulseScale = useRef(new Animated.Value(1)).current;

  // Switch and status animations
  useEffect(() => {
    Animated.spring(thumbPosition, {
      toValue: isOnline ? 25 : 0,
      useNativeDriver: true,
      tension: 100,
      friction: 10,
    }).start();

    Animated.timing(pulseOpacity, {
      toValue: isOnline ? 1 : 0.65,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOnline, thumbPosition, pulseOpacity]);

  // Online pulse animation
  useEffect(() => {
    if (!isOnline) {
      pulseScale.setValue(1);
      return;
    }

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.5,
          duration: 900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, [isOnline, pulseScale]);

  return (
    <View
      style={[
        styles.card,
        isOnline && styles.cardOnline,
      ]}
    >
      {/* Status Header */}
      <View style={styles.header}>
        <View style={styles.statusSection}>
          <View style={styles.statusRow}>
            {/* Animated Status Indicator */}
            <View style={styles.statusIndicatorContainer}>
              {isOnline && (
                <Animated.View
                  style={[
                    styles.statusPulse,
                    {
                      opacity: pulseOpacity,
                      transform: [{ scale: pulseScale }],
                    },
                  ]}
                />
              )}

              <Animated.View
                style={[
                  styles.statusDot,
                  isOnline && styles.statusDotOnline,
                  { opacity: pulseOpacity },
                ]}
              />
            </View>

            <Text
              style={[
                styles.statusLabel,
                isOnline && styles.statusLabelOnline,
              ]}
            >
              {isOnline ? 'ACTIVE STATUS' : 'YOUR STATUS'}
            </Text>
          </View>

          <Text style={styles.title}>
            {isOnline ? "You're online!" : "You're offline"}
          </Text>

          <Text style={styles.description}>
            {isOnline
              ? "You're visible to customers nearby. Stay ready for your next job!"
              : "Go online whenever you're ready to start earning."}
          </Text>
        </View>

        {/* Availability Toggle */}
        <Pressable
          onPress={() => onToggle(!isOnline)}
          accessibilityRole="switch"
          accessibilityState={{ checked: isOnline }}
          accessibilityLabel="Availability"
          hitSlop={8}
          style={[
            styles.switchTrack,
            isOnline && styles.switchTrackActive,
          ]}
        >
          <Animated.View
            style={[
              styles.switchThumb,
              {
                transform: [{ translateX: thumbPosition }],
              },
            ]}
          />
        </Pressable>
      </View>

      {/* Online Search Information */}
      {isOnline && (
        <View style={styles.onlineInfo}>
          <View style={styles.onlineInfoIcon}>
            <Text style={styles.onlineInfoIconText}>✓</Text>
          </View>

          <Text style={styles.onlineInfoText}>
            Searching for jobs within{' '}
            <Text style={styles.distance}>3 km</Text>
          </Text>

          <View style={styles.searchingIndicator}>
            <View style={styles.searchingDot} />
            <Text style={styles.searchingText}>LIVE</Text>
          </View>
        </View>
      )}

      {/* Offline CTA */}
      {!isOnline && (
        <AppButton
          title="Go online"
          onPress={() => onToggle(true)}
          variant="primary"
          fullWidth
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.small,
  },

  cardOnline: {
    borderColor: COLORS.primaryMuted,
    backgroundColor: '#F5F1FC',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },

  statusSection: {
    flex: 1,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },

  statusIndicatorContainer: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  statusPulse: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.success,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.textTertiary,
  },

  statusDotOnline: {
    backgroundColor: COLORS.success,
  },

  statusLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xxs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.2,
  },

  statusLabelOnline: {
    color: COLORS.primary,
  },

  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },

  // Availability Switch
  switchTrack: {
    width: 60,
    height: 34,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#D6D3DE',
    padding: 3,
    justifyContent: 'center',
  },

  switchTrackActive: {
    backgroundColor: COLORS.primary,
  },

  switchThumb: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    ...SHADOWS.medium,
  },

  // Online Search Information
  onlineInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E5DDF7',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.lg,
  },

  onlineInfoIcon: {
    width: 22,
    height: 22,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  onlineInfoIconText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },

  onlineInfoText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    flex: 1,
  },

  distance: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },

  searchingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },

  searchingDot: {
    width: 5,
    height: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.success,
    marginRight: 4,
  },

  searchingText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: 0.5,
  },

  // CTA
  button: {
    marginTop: SPACING.lg,
    minHeight: 52,
    borderRadius: BORDER_RADIUS.lg,
  },
});