import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

interface TodayStatsProps {
  earned?: number;
  jobs?: number;
  activeBookings?: number;
  showHeading?: boolean;
}

export default function TodayStats({
  earned = 0,
  jobs = 0,
  activeBookings = 0,
  showHeading = true,
}: TodayStatsProps) {
  const stats = [
    { label: 'Earned', value: `₹${earned}`, accent: true },
    { label: 'Jobs', value: String(jobs), accent: false },
    { label: 'Active', value: String(activeBookings), accent: false },
  ];

  return (
    <View style={styles.container}>
      {showHeading && (
        <View style={styles.headingContainer}>
          <View style={styles.headingAccent} />
          <Text style={styles.heading}>Today's Overview</Text>
        </View>
      )}

      <View style={styles.statsContainer}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <View style={styles.topAccent} />

            <Text style={styles.label}>{stat.label}</Text>

            <Text
              style={[
                styles.value,
                stat.accent && styles.earningValue,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {stat.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.lg,
  },

  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  headingAccent: {
    width: 4,
    height: 20,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  heading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.small,
  },

  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.primaryMuted,
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    marginBottom: SPACING.xs,
  },

  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },

  earningValue: {
    color: COLORS.primary,
  },
});