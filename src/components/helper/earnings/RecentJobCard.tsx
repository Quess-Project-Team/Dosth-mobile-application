import { StyleSheet, Text, View } from 'react-native';

import AppCard from '../HelperCard';
import AppBadge from '../../common/AppBadge';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

interface RecentJobCardProps {
  service: string;
  date: string;
  amount: number;
  duration: string;
  paymentStatus: 'Paid' | 'Awaiting payment';
}

export default function RecentJobCard({
  service,
  date,
  amount,
  duration,
  paymentStatus,
}: RecentJobCardProps) {
  const isPaid = paymentStatus === 'Paid';

  return (
    <AppCard style={styles.card}>
      <View style={styles.container}>
        {/* Left accent */}
        <View style={[styles.accent, !isPaid && styles.pendingAccent]} />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.jobInfo}>
              <Text style={styles.service} numberOfLines={1}>
                {service}
              </Text>

              <Text style={styles.date}>
                {date}
              </Text>
            </View>

            <View style={styles.paymentInfo}>
              <Text style={styles.amount}>₹{amount}</Text>

              <AppBadge
                label={paymentStatus}
                variant={isPaid ? 'success' : 'warning'}
              />
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.durationContainer}>
              <View style={styles.durationDot} />
              <Text style={styles.duration}>{duration}</Text>
            </View>

            <Text style={styles.paymentLabel}>
              {isPaid ? 'Payment received' : 'Payment pending'}
            </Text>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
    padding: 0,
    overflow: 'hidden',
    ...SHADOWS.small,
  },

  container: {
    flexDirection: 'row',
  },

  accent: {
    width: 4,
    backgroundColor: COLORS.accent,
  },

  pendingAccent: {
    backgroundColor: COLORS.warning,
  },

  content: {
    flex: 1,
    padding: SPACING.md,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  jobInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },

  service: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  date: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
  },

  paymentInfo: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },

  amount: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  durationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryMuted,
  },

  duration: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },

  paymentLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
});