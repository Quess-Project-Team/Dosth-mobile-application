import { StyleSheet, Text, View } from 'react-native';

import AppCard from '../../common/AppCard';
import AppBadge from '../../common/AppBadge';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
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
      <View style={styles.topRow}>
        <View style={styles.jobInfo}>
          <Text style={styles.service}>
            {service} · {date}
          </Text>

          <Text style={styles.duration}>
            {duration} paid
          </Text>
        </View>

        <View style={styles.paymentInfo}>
          <Text style={styles.amount}>
            ₹{amount}
          </Text>

          <AppBadge
            label={paymentStatus}
            variant={isPaid ? 'success' : 'warning'}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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

  duration: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
  },

  paymentInfo: {
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },

  amount: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
});