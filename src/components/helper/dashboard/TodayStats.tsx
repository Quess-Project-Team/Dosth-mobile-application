import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface TodayStatsProps {
  earned?: number;
  jobs?: number;
  onlineHours?: number;
  showHeading?: boolean;
}

export default function TodayStats({
  earned = 0,
  jobs = 0,
  onlineHours = 0,
  showHeading = true,
}: TodayStatsProps) {
  const stats = [
    { label: 'Earned', value: `₹${earned}` },
    { label: 'Jobs', value: String(jobs) },
    { label: 'Online', value: `${onlineHours}h` },
  ];

  return (
    <View style={styles.container}>
      {showHeading && (
        <Text style={styles.heading}>Today</Text>
      )}

      <View style={styles.statsContainer}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={styles.label}>{stat.label}</Text>
            <Text style={styles.value}>{stat.value}</Text>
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
  heading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.md,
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
    padding: SPACING.md,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },
  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.xs,
  },
});