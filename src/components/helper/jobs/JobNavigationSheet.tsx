import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
  COMPONENT_SIZES,
} from '../../../constants/theme';

import type { HelperWorkflowBooking } from '../../../types/helper';
import type { RouteCoordinate } from '../../../utils/encodedPolyline';
import HelperRouteMap from './HelperRouteMap';
import { resolveHistoricalPricingAliases } from '../../../utils/historicalPricing';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { platformAlert } from '../../../utils/platformAlert';
import AppDialogHost from '../../common/AppDialogHost';

interface JobNavigationSheetProps {
  booking?: HelperWorkflowBooking | null;
  onArrived: () => void;
  onCancel: () => void;
  isArriving?: boolean;
  helperLocation?: RouteCoordinate | null;
}

export default function JobNavigationSheet({
  booking,
  onArrived,
  onCancel,
  isArriving = false,
  helperLocation = null,
}: JobNavigationSheetProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetMaxHeight = Math.min(
    height * 0.86,
    height - insets.top - insets.bottom - COMPONENT_SIZES.bottomNavigationHeight,
  );
  const historicalPricing = resolveHistoricalPricingAliases(
    booking?.dynamicPricing,
    booking?.dynamic_pricing
  );

  const hourlyRate = Number(booking?.hourly_rate ?? NaN);
  const estimatedHours = Number(
    booking?.estimated_hours ?? NaN
  );

  const hasValidDuration =
    Number.isFinite(estimatedHours) &&
    estimatedHours > 0;

  const isHourlyBooking =
    !!booking &&
    (
      historicalPricing.status === 'LEGACY' ||
      (
        historicalPricing.status === 'VALID' &&
        historicalPricing.pricingModel === 'HOURLY'
      )
    );

  const scheduledLabel = formatScheduledAt(booking?.scheduled_at);

  const pricingModelLabels = {
    HOURLY: 'Hourly',
    FIXED: 'Fixed',
    QUANTITY: 'Quantity',
    PACKAGE: 'Package',
  };

  const pricingDisplay = !booking
    ? 'Unavailable'
    : historicalPricing.status === 'INVALID'
      ? 'Unavailable'
      : isHourlyBooking
        ? Number.isFinite(hourlyRate) && hourlyRate > 0
          ? `₹${hourlyRate}/hr`
          : 'Unavailable'
        : historicalPricing.status === 'VALID'
          ? pricingModelLabels[historicalPricing.pricingModel]
          : 'Unavailable';
  const [cancelModalVisible, setCancelModalVisible] = useState(false);

  // Entrance animations
  const [sheetAnim] = useState(() => new Animated.Value(60));
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [contentAnim] = useState(() => new Animated.Value(0));

  // Navigation pulse
  const [pulseAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const entranceAnimation = Animated.parallel([
      Animated.timing(sheetAnim, {
        toValue: 0,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 550,
        delay: 150,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    entranceAnimation.start();
    pulseAnimation.start();

    return () => {
      entranceAnimation.stop();
      pulseAnimation.stop();
    };
  }, [sheetAnim, opacityAnim, contentAnim, pulseAnim]);

  const handleCall = async () => {
    platformAlert.show('Customer Contact', 'Direct phone numbers are protected for privacy.');
  };

  const handleOpenMaps = async () => {
    const query = booking
      ? `${booking.latitude},${booking.longitude}`
      : encodeURIComponent('Service location');
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

    try {
      await Linking.openURL(mapsUrl);
    } catch {
      platformAlert.error('Unable to open maps', 'Please try again.');
    }
  };

  const handleCancel = () => {
    setCancelModalVisible(true);
  };

  const confirmCancel = () => {
    setCancelModalVisible(false);
    onCancel();
  };

  return (
    <>
      <Animated.View
        style={[
          styles.sheet,
          {
            height: sheetMaxHeight,
            transform: [{ translateY: sheetAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
        >
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Header */}
        <Animated.View
          style={[
            styles.headingRow,
            {
              opacity: contentAnim,
              transform: [
                {
                  translateY: contentAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.headingContainer}>
            <View style={styles.navigationIndicator}>
              <Animated.View
                style={[
                  styles.navigationDot,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              />
            </View>

            <View style={styles.headingTextContainer}>
              <Text style={styles.eyebrow}>CURRENT JOB #{booking?.id ?? ''}</Text>
              <Text style={styles.heading}>
                Head to customer
              </Text>
            </View>
          </View>

          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              {booking?.status ?? 'ASSIGNED'}
            </Text>
          </View>
        </Animated.View>

        {/* Route progress */}
        <Animated.View
          style={[
            styles.progressRow,
            {
              opacity: contentAnim,
            },
          ]}
        >
          <View style={styles.progressActive} />
          <View style={styles.progressActive} />
          <View style={styles.progressInactive} />
          <View style={styles.progressInactive} />
        </Animated.View>

        {booking ? <HelperRouteMap
          key={booking.id}
          bookingId={booking.id}
          helperLocation={helperLocation}
          customerLocation={
            Number.isFinite(booking.latitude) && Number.isFinite(booking.longitude)
              ? { latitude: booking.latitude, longitude: booking.longitude }
              : null
          }
        /> : null}

        {/* Address */}
        <Animated.View
          style={[
            styles.addressCard,
            {
              opacity: contentAnim,
              transform: [
                {
                  translateY: contentAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [18, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.addressTopRow}>
            <View style={styles.locationIconContainer}>
              <Text style={styles.locationIcon}>⌖</Text>
            </View>

            <View style={styles.addressInfo}>
              <Text style={styles.addressLabel}>CUSTOMER LOCATION</Text>
              <Text style={styles.address}>
                {booking?.address ?? 'Customer address'}
              </Text>
              {scheduledLabel ? (
                <Text style={styles.addressArea}>Scheduled: {scheduledLabel}</Text>
              ) : null}
              <Text style={styles.addressArea}>
                {booking
                  ? hasValidDuration
                    ? `${booking.category} · ${estimatedHours} hrs estimated`
                    : booking.category
                  : 'Booking details'}
              </Text>
            </View>
          </View>

          <View style={styles.addressDivider} />

          <View style={styles.routeInfoRow}>
            <View style={styles.routeInfoItem}>
              <Text style={styles.routeInfoValue}>
                {pricingDisplay}
              </Text>
              <Text style={styles.routeInfoLabel}>
                {isHourlyBooking ? 'Rate' : 'Pricing'}
              </Text>
            </View>

            <View style={styles.routeInfoDivider} />

            <View style={styles.routeInfoItem}>
              <Text style={styles.routeInfoValue}>
                {booking?.booking_type ?? 'NOW'}
              </Text>
              <Text style={styles.routeInfoLabel}>Type</Text>
            </View>

            <View style={styles.routeInfoDivider} />

            <View style={styles.routeInfoItem}>
              <Text style={styles.routeInfoValue}>
                {hasValidDuration
                  ? `${estimatedHours} hrs`
                  : 'Unavailable'}
              </Text>
              <Text style={styles.routeInfoLabel}>Job duration</Text>
            </View>
          </View>
        </Animated.View>

        {/* Customer actions */}
        <Animated.View
          style={[
            styles.actionsRow,
            {
              opacity: contentAnim,
              transform: [
                {
                  translateY: contentAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [15, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleCall}
            accessibilityRole="button"
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>☎</Text>
            </View>
            <Text style={styles.secondaryButtonText}>Call customer</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleOpenMaps}
            accessibilityRole="button"
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>↗</Text>
            </View>
            <Text style={styles.secondaryButtonText}>Open Maps</Text>
          </Pressable>
        </Animated.View>

        </ScrollView>

        <View style={[styles.stickyActions, { paddingBottom: Math.max(insets.bottom, SPACING.md) }]}>
          {/* Arrival action remains visible while booking details scroll. */}
          <Pressable
          style={({ pressed }) => [
            styles.arrivedButton,
            pressed && styles.arrivedButtonPressed,
          ]}
          onPress={onArrived}
          disabled={isArriving}
          accessibilityRole="button"
          accessibilityState={{ disabled: isArriving, busy: isArriving }}
        >
          {isArriving ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
              <ActivityIndicator color={COLORS.white} />
              <Text style={styles.arrivedButtonText}>Getting location…</Text>
            </View>
          ) : (
            <Text style={styles.arrivedButtonText}>I have arrived</Text>
          )}
          {!isArriving ? <View style={styles.arrivedArrow}>
            <Text style={styles.arrivedArrowText}>→</Text>
          </View> : null}
          </Pressable>

          {/* Cancellation remains accessible with the primary action. */}
          <View style={styles.cancelRow}>
            <Text style={styles.cancelLabel}>Need to cancel?</Text>

          <Pressable
            onPress={handleCancel}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.cancelButtonText}>Cancel this job</Text>
          </Pressable>
          </View>
        </View>
      </Animated.View>

      {/* Cancellation confirmation */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={styles.modalCard}>
            <View style={styles.modalIconContainer}>
              <Text style={styles.modalIcon}>!</Text>
            </View>

            <Text style={styles.modalTitle}>Cancel this job?</Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to cancel this accepted job?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.keepButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => setCancelModalVisible(false)}
                accessibilityRole="button"
              >
                <Text style={styles.keepButtonText}>Keep job</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.confirmCancelButton,
                  pressed && styles.confirmCancelPressed,
                ]}
                onPress={confirmCancel}
                accessibilityRole="button"
              >
                <Text style={styles.confirmCancelText}>Cancel job</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
        <AppDialogHost />
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 0,
    elevation: 18,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },

  bodyScroll: { flex: 1, minHeight: 0 },
  bodyContent: { paddingBottom: SPACING.sm },
  stickyActions: { paddingTop: SPACING.xs, backgroundColor: COLORS.background },

  handle: {
    width: 40,
    height: 4,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },

  navigationIndicator: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navigationDot: {
    width: 10,
    height: 10,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  headingTextContainer: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.3,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    marginBottom: 3,
  },

  heading: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },

  distanceText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  badgeDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.primaryMuted,
  },

  progressRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },

  progressActive: {
    flex: 1,
    height: 5,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },

  progressInactive: {
    flex: 1,
    height: 5,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.full,
  },

  addressCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    ...SHADOWS.small,
  },

  addressTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },

  locationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationIcon: {
    fontSize: 24,
    color: COLORS.primary,
  },

  addressInfo: {
    flex: 1,
  },

  addressLabel: {
    fontSize: 10,
    letterSpacing: 1.1,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },

  address: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  addressArea: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 19,
  },

  addressDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.md,
  },

  routeInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  routeInfoItem: {
    alignItems: 'center',
    flex: 1,
  },

  routeInfoValue: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  routeInfoLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  routeInfoDivider: {
    width: 1,
    height: 26,
    backgroundColor: COLORS.divider,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },

  secondaryButton: {
    flex: 1,
    height: 50,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },

  buttonPressed: {
    backgroundColor: COLORS.primaryLight,
    transform: [{ scale: 0.97 }],
  },

  actionIcon: {
    width: 26,
    height: 26,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionIconText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },

  secondaryButtonText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  arrivedButton: {
    height: 56,
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'relative',
  },

  arrivedButtonPressed: {
    backgroundColor: COLORS.primaryDark,
    transform: [{ scale: 0.98 }],
  },

  arrivedButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textInverse,
  },

  arrivedArrow: {
    position: 'absolute',
    right: 16,
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  arrivedArrowText: {
    color: COLORS.textInverse,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
  },

  cancelRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: SPACING.md,
  },

  cancelLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  cancelButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.error,
    fontWeight: FONT_WEIGHT.semibold,
  },

  // Cancellation modal
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },

  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },

  modalIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  modalIcon: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.error,
  },

  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  modalDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    lineHeight: 21,
  },

  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },

  keepButton: {
    flex: 1,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  keepButtonText: {
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.semibold,
  },

  confirmCancelButton: {
    flex: 1,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
  },

  confirmCancelPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },

  confirmCancelText: {
    color: COLORS.textInverse,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
