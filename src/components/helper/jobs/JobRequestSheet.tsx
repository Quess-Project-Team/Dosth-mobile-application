import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

import AppCard from '../HelperCard';
import AppButton from '../HelperButton';

import type { HelperJobOffer } from '../../../types/helper';
import { resolveHistoricalPricingAliases } from '../../../utils/historicalPricing';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';

interface JobRequestSheetProps {
  countdownSeconds: number;
  offer?: HelperJobOffer | null;
  isSubmitting?: boolean;
  onAccept: () => void;
  onReject: () => void;
}

export default function JobRequestSheet({
  countdownSeconds,
  offer,
  isSubmitting = false,
  onAccept,
  onReject,
}: JobRequestSheetProps) {
const historicalPricing = resolveHistoricalPricingAliases(
  offer?.dynamicPricing,
  offer?.dynamic_pricing
);

  const estimatedHours = Number(
    offer?.estimated_hours ?? NaN
  );

  const estimatedAmount = Number(
    offer?.estimate_amount ?? NaN
  );

  const hasValidDuration =
    Number.isFinite(estimatedHours) &&
    estimatedHours > 0;

  const hasValidEstimate =
    Number.isFinite(estimatedAmount) &&
    estimatedAmount >= 0;

  const isHourlyBooking =
    !!offer &&
    (
      historicalPricing.status === 'LEGACY' ||
      (
        historicalPricing.status === 'VALID' &&
        historicalPricing.pricingModel === 'HOURLY'
      )
    );

  const scheduledLabel = formatScheduledAt(offer?.scheduled_at);
  const taskSummary = (offer?.tasks ?? [])
    .map((task) => (task.quantity && task.quantity > 1 ? `${task.name} × ${task.quantity}` : task.name))
    .filter(Boolean)
    .join(', ');

  const pricingModelLabels = {
    HOURLY: 'Hourly pricing',
    FIXED: 'Fixed pricing',
    QUANTITY: 'Quantity pricing',
    PACKAGE: 'Package pricing',
  };

  const pricingHint =
    historicalPricing.status === 'VALID'
      ? pricingModelLabels[historicalPricing.pricingModel]
      : historicalPricing.status === 'INVALID'
        ? 'Pricing unavailable'
        : 'For this job';
  return (
    <AppCard style={styles.sheet} padding={SPACING.lg}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <View style={styles.requestIcon}>
            <Ionicons
              name="notifications-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <View>
            <Text style={styles.title}>New job request</Text>
            <Text style={styles.subtitle}>A nearby customer needs help</Text>
          </View>
        </View>

        <View
          style={[
            styles.timerBadge,
            countdownSeconds <= 10 && styles.timerUrgent,
          ]}
        >
          <Ionicons
            name="timer-outline"
            size={14}
            color={countdownSeconds <= 10 ? COLORS.error : COLORS.warning}
          />
          <Text
            style={[
              styles.timerText,
              countdownSeconds <= 10 && styles.timerUrgentText,
            ]}
          >
            0:{String(countdownSeconds).padStart(2, '0')}
          </Text>
        </View>
      </View>

      {/* Time left to respond */}
      <View style={styles.countdownTrack}>
        <View
          style={[
            styles.countdownFill,
            { width: `${Math.min(100, Math.max(0, (countdownSeconds / (offer?.expires_in_seconds || 30)) * 100))}%` },
          ]}
        />
      </View>

      {/* Job details */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="briefcase-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Service</Text>
          <Text style={styles.value}>
            {offer
              ? `${offer.category} · ${offer.booking_type}`
              : 'Service unavailable'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="location-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Location</Text>
          <Text style={styles.value}>
            {offer?.location_visibility === 'RESTRICTED_BEFORE_ASSIGNMENT'
              ? 'Shown after you accept'
              : 'Nearby customer'}
          </Text>
        </View>

        {taskSummary ? (
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="list-outline" size={16} color={COLORS.primary} />
            </View>

            <Text style={styles.label}>Tasks</Text>
            <Text style={styles.value} numberOfLines={2}>{taskSummary}</Text>
          </View>
        ) : null}

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>When</Text>
          <Text style={styles.value}>{scheduledLabel ?? 'As soon as possible'}</Text>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Est. duration</Text>
          <Text style={styles.value}>
            {hasValidDuration
              ? `${estimatedHours} hours`
              : 'Unavailable'}
          </Text>
        </View>
      </View>

      {/* Earnings */}
      <View style={styles.earningCard}>
        <View style={styles.earningTopRow}>
          <View>
            <Text style={styles.earningLabel}>
              {isHourlyBooking
                ? 'Estimated amount'
                : 'Job pricing'}
            </Text>

            <Text style={styles.earningHint}>
              {pricingHint}
            </Text>
          </View>

          <View style={styles.earningIcon}>
            <Ionicons
              name="wallet-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>
        </View>

        <Text style={styles.earningAmount}>
          {isHourlyBooking && hasValidEstimate
            ? `₹${estimatedAmount.toLocaleString('en-IN')}`
            : 'Pending'}
        </Text>
      </View>
      {/* Note */}
      <View style={styles.noteContainer}>
        <Ionicons
          name="information-circle-outline"
          size={16}
          color={COLORS.textSecondary}
        />

        <Text style={styles.note}>
          {isHourlyBooking
            ? 'Exact address is shown after you accept. Final earnings are calculated by the backend based on applicable billing rules.'
            : 'Exact address is shown after you accept. Final earnings are determined by the applicable pricing and settlement rules.'}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <AppButton
          title="Reject"
          variant="outline"
          onPress={onReject}
          disabled={isSubmitting}
          fullWidth
        />

        <AppButton
          title="Accept job"
          variant="primary"
          onPress={onAccept}
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    ...SHADOWS.medium,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },

  requestIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  subtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },

  timerUrgent: {
    backgroundColor: COLORS.errorLight,
  },

  timerText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.warning,
  },

  timerUrgentText: {
    color: COLORS.error,
  },

  countdownTrack: {
    height: 4,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
    marginVertical: SPACING.md,
  },

  countdownFill: {
    height: '100%',
    backgroundColor: COLORS.progress,
  },

  details: {
    gap: SPACING.md,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  value: {
    flex: 1,
    textAlign: 'right',
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  earningCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    borderWidth: 0,
    borderColor: COLORS.primaryMuted,
  },

  earningTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  earningLabel: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  earningHint: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },

  earningIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  earningAmount: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.sm,
  },

  noteContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },

  note: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
  },

  actions: {
    flexDirection: 'column-reverse',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
});