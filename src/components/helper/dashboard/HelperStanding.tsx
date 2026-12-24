import { StyleSheet, Text, View } from 'react-native';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

interface HelperStandingProps {
  rating?: number;
  acceptanceRate?: number;
  jobsDone?: number;
}

export default function HelperStanding({
  rating = 4.8,
  acceptanceRate = 92,
  jobsDone = 126,
}: HelperStandingProps) {
  const stats = [
    { label: 'Rating', value: rating.toFixed(1), suffix: '★', highlight: true },
    { label: 'Accepted', value: `${acceptanceRate}%`, highlight: false },
    { label: 'Jobs done', value: String(jobsDone), highlight: false },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <View style={styles.headingAccent} />
        <Text style={styles.heading}>Your standing</Text>
      </View>

      <View style={styles.statsContainer}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <View style={styles.topAccent} />

            <Text style={styles.label}>{stat.label}</Text>

            <View style={styles.valueContainer}>
              <Text
                style={[
                  styles.value,
                  stat.highlight && styles.highlightValue,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {stat.value}
              </Text>

              {stat.suffix && (
                <Text style={styles.suffix}>{stat.suffix}</Text>
              )}
            </View>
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
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  headingAccent: {
    width: 4,
    height: 20,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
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
    backgroundColor: COLORS.accent,
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    marginBottom: SPACING.xs,
  },

  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },

  highlightValue: {
    color: COLORS.primary,
  },

  suffix: {
    color: '#F59E0B',
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
});