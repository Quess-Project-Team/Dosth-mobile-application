import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

import AppCard from '../../common/AppCard';
import AppButton from '../../common/AppButton';

import type { HelperJobOffer } from '../../../types/helper';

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
  const helperNet = offer?.price_preview?.helper_net;
  const currency = offer?.price_preview?.currency;
  const earningAmount = helperNet != null && Number.isFinite(Number(helperNet))
    ? `${currency === 'INR' ? '₹' : currency ? `${currency} ` : ''}${Number(helperNet).toFixed(2)}`
    : 'Not available';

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

      {/* Divider */}
      <View style={styles.divider} />

      {/* Job details */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="briefcase-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Service</Text>
          <Text style={styles.value}>
            {offer ? `${offer.category} · ${offer.booking_type}` : 'Service details unavailable'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="location-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Location</Text>
          <Text style={styles.value}>
            {offer?.location_visibility || 'Location shown after acceptance'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
          </View>

          <Text style={styles.label}>Est. duration</Text>
          <Text style={styles.value}>
            {offer ? `${offer.estimated_hours} hours` : 'Not provided'}
          </Text>
        </View>
        {offer?.tasks?.length ? (
          <Text style={styles.tasks} numberOfLines={2}>
            Tasks: {offer.tasks.map((task) => task.name).join(', ')}
          </Text>
        ) : null}
      </View>

      {/* Earnings */}
      <View style={styles.earningCard}>
        <View style={styles.earningTopRow}>
          <View>
            <Text style={styles.earningLabel}>Estimated earnings</Text>
            <Text style={styles.earningHint}>For this job</Text>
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
          {earningAmount}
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
          Exact address is shown after you accept. Final earning depends on actual
          time worked.
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <AppButton
          title="Reject"
          variant="outline"
          onPress={onReject}
          disabled={isSubmitting}
          style={styles.actionButton}
        />

        <AppButton
          title="Accept job"
          variant="primary"
          onPress={onAccept}
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.actionButton}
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
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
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

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.lg,
  },

  details: {
    gap: SPACING.md,
  },

  tasks: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginLeft: 38,
    marginTop: -SPACING.sm,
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
    borderWidth: 1,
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
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },

  actionButton: {
    flex: 1,
  },
});
