import SlideButton from '../SlideButton';
import { useEffect, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

import AppButton from '../HelperButton';
import AppBadge from '../../common/AppBadge';
import JobProgress from './JobProgress';
import DisputeStatusBanner from '../../common/DisputeStatusBanner';
import ReportProblemModal from '../../common/ReportProblemModal';

import { helperService } from '../../../services/helperService';
import type { CreateDisputeRequest } from '../../../types/dispute';
import type { HelperWorkflowBooking } from '../../../types/helper';
import { resolveHistoricalPricingAliases } from '../../../utils/historicalPricing';
import { platformAlert } from '../../../utils/platformAlert';
import { formatElapsed, getBookingAmount, getElapsedMinutes } from '../../../utils/jobSession';

interface JobTimerProps {
  booking?: HelperWorkflowBooking | null;
  onComplete: () => void;
  onRequestOvertime?: (minutes: number) => Promise<void>;
  onReportDispute?: (payload: CreateDisputeRequest) => Promise<void>;
}

export default function JobTimer({
  booking,
  onComplete,
  onRequestOvertime,
  onReportDispute,
}: JobTimerProps) {
const historicalPricing = resolveHistoricalPricingAliases(
  booking?.dynamicPricing,
  booking?.dynamic_pricing
);

  const isHourlyBooking =
    !!booking &&
    (
      historicalPricing.status === 'LEGACY' ||
      (
        historicalPricing.status === 'VALID' &&
        historicalPricing.pricingModel === 'HOURLY'
      )
    );

  const estimatedHoursValue = Number(
    booking?.estimated_hours ?? NaN
  );

  const estimatedMinutes = Math.round(
    estimatedHoursValue * 60
  );

  const canRequestOvertime =
    isHourlyBooking &&
    Number.isFinite(estimatedMinutes) &&
    estimatedMinutes > 0 &&
    !!onRequestOvertime &&
    (
      historicalPricing.status === 'LEGACY' ||
      (
        historicalPricing.status === 'VALID' &&
        historicalPricing.breakdown.discountMinor === 0
      )
    );

  const [nowMs, setNowMs] = useState(() => Date.now());
  // Only used if the backend sends no start time.
  const [openedAtMs] = useState(() => Date.now() - (booking?.elapsed_seconds ?? 0) * 1000);
  const [extensionRequested, setExtensionRequested] = useState(false);

  // Animation values
  const [screenAnim] = useState(() => new Animated.Value(0));
  const [timerPulse] = useState(() => new Animated.Value(1));
  const [timerGlow] = useState(() => new Animated.Value(0));
  const [earningAnim] = useState(() => new Animated.Value(0));

  // Entrance animation
  useEffect(() => {
    const animation = Animated.timing(screenAnim, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [screenAnim]);

  // Timer pulse
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(timerPulse, {
          toValue: 1.015,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(timerPulse, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [timerPulse]);

  // Live timer. Each tick reads the clock, so missed ticks cannot make it lag.
  useEffect(() => {
    const update = () => setNowMs(Date.now());
    const interval = setInterval(update, 1000);
    // Catch up as soon as the app or browser tab is back in focus.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  // Animate earnings indicator
  useEffect(() => {
    const animation = Animated.timing(earningAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [earningAnim]);
  const startedAtText = booking?.started_at ?? booking?.timeline?.started_at;
  const parsedStartMs = startedAtText ? Date.parse(startedAtText) : NaN;
  const startedAtMs = Number.isFinite(parsedStartMs) ? parsedStartMs : openedAtMs;
  const elapsedMinutes = getElapsedMinutes(startedAtMs, nowMs);

  const bookingAmount = getBookingAmount(booking);

  const startedTime = new Date(startedAtMs).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const estimatedHours = estimatedHoursValue;

  const isPastEstimate = elapsedMinutes >= estimatedMinutes;

  // Extension request
  const handleExtensionRequest = async () => {
    if (!canRequestOvertime) {
      return;
    }
    if (onRequestOvertime) {
      try {
        await onRequestOvertime(30);
        setExtensionRequested(true);
        platformAlert.success(
          'Request sent',
          'Your request for 30 additional minutes has been sent to the customer.',
        );
      } catch (err) {
        platformAlert.error(
          'Request failed',
          err instanceof Error ? err.message : 'Unable to send overtime request.',
        );
      }
      return;
    }

    setExtensionRequested(true);
    platformAlert.warning(
      'Request unavailable',
      'Overtime workflow requires active backend workflow connection.',
    );
  };

  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [disputeRefreshTrigger, setDisputeRefreshTrigger] = useState(0);

  // Report problem
  const handleReport = () => {
    if (!booking?.id) {
      platformAlert.warning(
        'Unavailable',
        'No active booking available. Please refresh and try again.'
      );
      return;
    }
    setReportModalVisible(true);
  };

  return (
    <Animated.View needsOffscreenAlphaCompositing
      style={[
        styles.screen,
        {
          opacity: screenAnim,
          transform: [
            {
              translateY: screenAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [22, 0],
              }),
            },
          ],
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerAccent} />
          <View>
            <Text style={styles.heading}>Job in progress</Text>
            <Text style={styles.headerSubtitle}>
              Your work session is active
            </Text>
          </View>
        </View>

        <AppBadge
          label={`Started ${startedTime}`}
          variant="success"
        />
      </View>

      <JobProgress step={4} label="Work" />

      {/* Live Timer */}
      <Animated.View
        style={[
          styles.timerCard,
          {
            transform: [{ scale: timerPulse }],
          },
        ]}
      >
        <View style={styles.timerCardHeader}>
          <View style={styles.liveIndicator}>
            <Animated.View
              style={[
                styles.liveDot,
                {
                  opacity: timerPulse.interpolate({
                    inputRange: [1, 1.015],
                    outputRange: [0.65, 1],
                  }),
                },
              ]}
            />
            <Text style={styles.liveText}>LIVE TRACKING</Text>
          </View>

          <View style={styles.timerIconContainer}>
            <Animated.View
              style={[
                styles.timerIconGlow,
                {
                  opacity: timerGlow,
                },
              ]}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>TIME WORKED</Text>

        <Text style={styles.timerValue}>
          {formatElapsed(elapsedMinutes)}
        </Text>

        <View style={styles.timerUnderline}>
          <View style={styles.timerUnderlineActive} />
        </View>

        <Text style={styles.timerDescription}>
          Recorded by MyDosth servers. Neither phone can change it.
        </Text>
      </Animated.View>

      {/* Job information */}
      <View style={styles.detailsCard}>
        <View style={styles.detailsHeader}>
          <Text style={styles.detailsTitle}>Job details</Text>
          <View style={styles.detailsHeaderDot} />
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>♙</Text>
          </View>

          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Service</Text>
            <Text style={styles.detailValue}>
              {booking?.category ?? 'Service'} (#{booking?.id ?? '-'})
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>⌖</Text>
          </View>

          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>
              {booking?.address ?? 'Customer location'}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>◷</Text>
          </View>

          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Estimated duration</Text>
            <Text style={styles.detailValue}>
              {Number.isFinite(estimatedHours) && estimatedHours > 0
                ? `${estimatedHours} hours`
                : 'Not available'}
            </Text>
          </View>
        </View>

        <View style={styles.detailDivider} />

        {/* Earnings */}
        <Animated.View needsOffscreenAlphaCompositing
          style={[
            styles.earningRow,
            {
              opacity: earningAnim,
              transform: [
                {
                  translateY: earningAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View>
            <Text style={styles.earningLabel}>
              {bookingAmount?.isBilled ? 'Billed amount' : 'Estimated service amount'}
            </Text>

            <Text style={styles.earningCaption}>
              {bookingAmount?.isBilled ? 'From the booking bill' : 'From the booking estimate'}
            </Text>
          </View>

          <Text style={styles.earnedValue}>
            {bookingAmount ? `₹${bookingAmount.amount.toLocaleString('en-IN')}` : 'Pending'}
          </Text>
        </Animated.View>
      </View>

      {/* Additional time */}
      {canRequestOvertime && isPastEstimate && (
        <View style={styles.extensionCard}>
          <View style={styles.extensionHeader}>
            <View style={styles.extensionTitleRow}>
              <View style={styles.extensionIconContainer}>
                <Text style={styles.extensionIcon}>◷</Text>
              </View>
              <Text style={styles.extensionTitle}>
                Running past the estimate?
              </Text>
            </View>

            <AppBadge
              label="Needs approval"
              variant="warning"
            />
          </View>

          <Text style={styles.extensionDescription}>
            Ask the customer for more time. Work beyond the estimate is paid only if they approve.
          </Text>

          <AppButton
            title={
              extensionRequested
                ? 'Request sent'
                : 'Request 30 more minutes'
            }
            variant="outline"
            fullWidth
            disabled={extensionRequested}
            onPress={handleExtensionRequest}
            style={styles.extensionButton}
          />
        </View>
      )}

      {/* Bottom actions */}
      <View style={styles.bottomActions}>
        <SlideButton title="Slide to end job" onConfirm={onComplete} />

        {booking?.id ? (
          <DisputeStatusBanner
            bookingId={booking.id}
            fetchDisputes={helperService.getDisputes}
            refreshTrigger={disputeRefreshTrigger}
            isActiveJob
          />
        ) : null}

        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>
            Problem with this job?
          </Text>

          <Pressable
            onPress={handleReport}
            accessibilityRole="button"
            hitSlop={8}
          >
            {({ pressed }) => (
              <Text
                style={[
                  styles.reportButtonText,
                  pressed && styles.reportPressed,
                ]}
              >
                Report it
              </Text>
            )}
          </Pressable>
        </View>
      </View>

      {booking?.id ? (
        <ReportProblemModal
        helperTheme
          visible={reportModalVisible}
          bookingId={booking.id}
          onClose={() => setReportModalVisible(false)}
          onSubmit={async (payload) => {
            if (onReportDispute) {
              await onReportDispute(payload);
              return;
            }
            await helperService.raiseDispute(
              booking.id,
              payload.description,
              payload.category
            );
          }}
          onSubmitted={() => {
            setDisputeRefreshTrigger((prev) => prev + 1);
          }}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },

  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  headerAccent: {
    width: 4,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
  },

  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Timer
  timerCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 205,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },

  timerCardHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },

  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#86EFAC',
  },

  liveText: {
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textInverse,
  },

  timerIconContainer: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  timerIconGlow: {
    flex: 1,
  },

  sectionLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.7)',
  },

  timerValue: {
    fontSize: 48,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textInverse,
    marginVertical: SPACING.xs,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },

  timerUnderline: {
    width: 65,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },

  timerUnderlineActive: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.accent,
  },

  timerDescription: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 19,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.72)',
  },

  // Details
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.small,
  },

  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },

  detailsTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  detailsHeaderDot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  detailIconContainer: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailIcon: {
    fontSize: 17,
    color: COLORS.primary,
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },

  detailValue: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginTop: 2,
  },

  detailDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },

  earningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  earningLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  earningCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  earnedValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  // Extension
  extensionCard: {
    backgroundColor: COLORS.warningLight,
    borderWidth: 1,
    borderColor: '#F5D78E',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },

  extensionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  extensionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },

  extensionIconContainer: {
    width: 30,
    height: 30,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FFF1C7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  extensionIcon: {
    color: COLORS.warning,
    fontSize: 18,
  },

  extensionTitle: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  extensionDescription: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },

  extensionButton: {
    marginTop: SPACING.md,
  },

  // Bottom
  bottomActions: {
    marginTop: 'auto',
    paddingTop: SPACING.lg,
  },

  completeButton: {
    minHeight: 54,
  },

  reportRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.md,
  },

  reportLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  reportButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.error,
    fontWeight: FONT_WEIGHT.semibold,
  },

  reportPressed: {
    opacity: 0.65,
  },
});