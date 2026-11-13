import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import AppCard from '../../common/AppCard';
import AppButton from '../../common/AppButton';

interface JobRequestSheetProps {
  countdownSeconds: number;
  onAccept: () => void;
  onReject: () => void;
}

export default function JobRequestSheet({
  countdownSeconds,
  onAccept,
  onReject,
}: JobRequestSheetProps) {
  return (
    <AppCard style={styles.sheet} padding={SPACING.lg}>
      <View style={styles.header}>
        <Text style={styles.title}>New job request</Text>

        <View style={styles.timerBadge}>
          <Text style={styles.timerText}>
            0:{String(countdownSeconds).padStart(2, '0')} left
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Service</Text>
          <Text style={styles.value}>Cleaning · Now</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Area</Text>
          <Text style={styles.value}>Indiranagar, 1.4 km away</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Estimated time</Text>
          <Text style={styles.value}>2 hours</Text>
        </View>
      </View>

      <View style={styles.earningCard}>
        <Text style={styles.earningLabel}>You could earn</Text>
        <Text style={styles.earningAmount}>₹480</Text>
      </View>

      <Text style={styles.note}>
        Exact address is shown after you accept. Final earning
        depends on actual time worked.
      </Text>

      <View style={styles.actions}>
        <AppButton
          title="Reject"
          variant="outline"
          onPress={onReject}
          style={styles.actionButton}
        />

        <AppButton
          title="Accept job"
          variant="primary"
          onPress={onAccept}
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
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  timerBadge: {
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },

  timerText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.warning,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.lg,
  },

  details: {
    gap: SPACING.lg,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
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
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.xl,
  },

  earningLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  earningAmount: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.xs,
  },

  note: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    marginTop: SPACING.md,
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