import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppCard from '../HelperCard';
import EarningsChart, { type DailyEarning } from './EarningsChart';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  SHADOWS,
} from '../../../constants/theme';

const DEFAULT_DAYS: DailyEarning[] = [
  { day: 'Mon', amount: 0 },
  { day: 'Tue', amount: 0 },
  { day: 'Wed', amount: 0 },
  { day: 'Thu', amount: 0 },
  { day: 'Fri', amount: 0 },
  { day: 'Sat', amount: 0 },
  { day: 'Sun', amount: 0 },
];

interface WeeklyEarningsCardProps {
  totalEarned?: number;
  dailyData?: DailyEarning[];
  periodLabel?: string;
}

export default function WeeklyEarningsCard({
  totalEarned,
  dailyData,
  periodLabel = 'Earnings',
}: WeeklyEarningsCardProps) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const chartData = dailyData && dailyData.length > 0 ? dailyData : DEFAULT_DAYS;

  const computedTotal =
    totalEarned !== undefined
      ? totalEarned
      : chartData.reduce((total, item) => total + item.amount, 0);

  const selectedEarning = chartData.find(
    (item) => item.day === selectedDay,
  );

  const displayedAmount = selectedEarning?.amount ?? computedTotal;

  const handleDayPress = (day: string) => {
    setSelectedDay((currentDay) =>
      currentDay === day ? null : day,
    );
  };

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headingContainer}>
          <View style={styles.headingAccent} />
          <Text style={styles.heading}>Earnings Overview</Text>
        </View>

        <View style={styles.periodBadge}>
          <Text style={styles.periodBadgeText}>
            {selectedDay ?? periodLabel}
          </Text>
        </View>
      </View>

      <View style={styles.amountSection}>
        <Text style={styles.amountLabel}>
          {selectedDay ? `${selectedDay} earnings` : 'Total earned'}
        </Text>

        <View style={styles.amountRow}>
          <Text style={styles.currency}>₹</Text>
          <Text style={styles.amount}>
            {displayedAmount.toLocaleString('en-IN')}
          </Text>
          <View style={styles.earnedBadge}>
            <Text style={styles.earnedBadgeText}>EARNED</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartSection}>
        <EarningsChart
          data={chartData}
          selectedDay={selectedDay}
          onDayPress={handleDayPress}
        />
      </View>

      <View style={styles.footer}>
        <View style={styles.footerIndicator} />
        <Text style={styles.footerText}>
          {selectedDay
            ? `Showing earnings for ${selectedDay}`
            : 'Tap a day to view its earnings'}
        </Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  headingAccent: {
    width: 3,
    height: 17,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
  },

  heading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  periodBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
  },

  periodBadgeText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  amountSection: {
    marginTop: SPACING.lg,
  },

  amountLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },

  currency: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    marginRight: 2,
  },

  amount: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.5,
  },

  earnedBadge: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: 20,
    marginLeft: SPACING.sm,
  },

  earnedBadgeText: {
    color: COLORS.success,
    fontSize: 9,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 0.5,
  },

  chartSection: {
    marginTop: SPACING.lg,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  footerIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginRight: SPACING.sm,
  },

  footerText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
});