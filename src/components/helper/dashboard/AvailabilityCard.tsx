import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { HelperAvailability } from '../../../types/helper';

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
  availability: HelperAvailability | null;
  onToggle: (value: boolean) => void;
}

export default function AvailabilityCard({
  availability,
  onToggle,
}: AvailabilityCardProps) {
  const isOnline = availability?.status === 'ONLINE';
  const isEligible = isOnline && availability?.dispatch_ready === true;
  const locationIsFresh = availability?.location_fresh === true;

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

  // Pulse only when the helper is eligible to receive jobs
  useEffect(() => {
    if (!isEligible) {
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
  }, [isEligible, pulseScale]);

  // Convert backend reason codes into readable text without
  // assuming what an unknown reason means.
  const formatReason = (reason: string) =>
    reason
      .replace(/[_-]+/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const eligibilityReasons = availability?.reasons ?? [];

  const getTitle = () => {
    if (!isOnline) return "You're offline";
    if (isEligible) return "You're online!";
    return "You're online, but not ready for jobs";
  };

  const getDescription = () => {
    if (!isOnline) {
      return "Go online whenever you're ready to start earning.";
    }

    if (isEligible) {
      return "You're eligible to receive job requests. Stay ready for your next job!";
    }

    if (!locationIsFresh) {
      return "Your location information is not currently fresh. Update your location to improve availability.";
    }

    return "Your account is online, but currently not eligible to receive job requests.";
  };

  return (
    <View
      style={[
        styles.card,
        isOnline && styles.cardOnline,
        isOnline && !isEligible && styles.cardWarning,
      ]}
    >
      {/* Status Header */}
      <View style={styles.header}>
        <View style={styles.statusSection}>
          <View style={styles.statusRow}>
            {/* Animated Status Indicator */}
            <View style={styles.statusIndicatorContainer}>
              {isEligible && (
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
                  isOnline && !isEligible && styles.statusDotWarning,
                  { opacity: pulseOpacity },
                ]}
              />
            </View>

            <Text
              style={[
                styles.statusLabel,
                isOnline && styles.statusLabelOnline,
                isOnline && !isEligible && styles.statusLabelWarning,
              ]}
            >
              {!isOnline
                ? 'YOUR STATUS'
                : isEligible
                  ? 'ACTIVE STATUS'
                  : 'ACTION REQUIRED'}
            </Text>
          </View>

          <Text style={styles.title}>{getTitle()}</Text>

          <Text style={styles.description}>
            {getDescription()}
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

      {/* Eligible Online Information */}
      {isEligible && (
        <View style={styles.onlineInfo}>
          <View style={styles.onlineInfoIcon}>
            <Text style={styles.onlineInfoIconText}>✓</Text>
          </View>

          <Text style={styles.onlineInfoText}>
            Ready to receive job requests
          </Text>

          <View style={styles.searchingIndicator}>
            <View style={styles.searchingDot} />
            <Text style={styles.searchingText}>LIVE</Text>
          </View>
        </View>
      )}

      {/* Online but Ineligible Information */}
      {isOnline && !isEligible && (
        <View style={styles.warningInfo}>
          <View style={styles.warningIcon}>
            <Text style={styles.warningIconText}>!</Text>
          </View>

          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>
              Job requests unavailable
            </Text>

            {eligibilityReasons.length > 0 ? (
              eligibilityReasons.map((reason, index) => (
                <Text
                  key={`${reason}-${index}`}
                  style={styles.reasonText}
                >
                  • {formatReason(reason)}
                </Text>
              ))
            ) : (
              <Text style={styles.reasonText}>
                Your account is currently not eligible to receive jobs.
              </Text>
            )}

            {!locationIsFresh && (
              <Text style={styles.locationWarning}>
                Your location may need to be refreshed.
              </Text>
            )}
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

  cardWarning: {
    borderColor: '#E5B85C',
    backgroundColor: '#FFFBF2',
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

  statusDotWarning: {
    backgroundColor: '#D99A24',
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

  statusLabelWarning: {
    color: '#A36C12',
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

  // Eligible Online Information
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

  // Ineligible Warning
  warningInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF5DF',
    borderWidth: 1,
    borderColor: '#F0D69D',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  warningIcon: {
    width: 22,
    height: 22,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F8E5B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  warningIconText: {
    color: '#A36C12',
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },

  warningContent: {
    flex: 1,
  },

  warningTitle: {
    color: '#8A5B0B',
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.xs,
  },

  reasonText: {
    color: '#8A6B32',
    fontSize: FONT_SIZE.xs,
    lineHeight: 19,
  },

  locationWarning: {
    color: '#8A5B0B',
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  // CTA
  button: {
    marginTop: SPACING.lg,
    minHeight: 52,
    borderRadius: BORDER_RADIUS.lg,
  },
});
