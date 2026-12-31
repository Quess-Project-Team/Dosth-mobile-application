import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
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
  return (
    <View style={styles.container}>
      {showHeading && (
        <View style={styles.headingContainer}>
          <View style={styles.headingAccent} />
          <Text style={styles.heading}>Today's Overview</Text>
        </View>
      )}

      <Pressable
        style={styles.summaryCard}
        onPress={() => router.replace('/helper/(tabs)/earnings')}
        accessibilityRole="button"
        accessibilityLabel={`Earned today ₹${earned}. ${jobs} jobs completed, ${activeBookings} active. View earnings`}
      >
        <View style={styles.summaryText}>
          <Text style={styles.label}>Earned today</Text>
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            ₹{earned}
          </Text>
          <Text style={styles.meta}>
            Jobs completed: {jobs}   ·   Active: {activeBookings}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={COLORS.white} />
      </Pressable>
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
    backgroundColor: COLORS.accent,
  },

  heading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
  },

  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.small,
  },

  summaryText: {
    flex: 1,
  },

  label: {
    color: COLORS.white,
    fontSize: FONT_SIZE.sm,
  },

  value: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    marginVertical: SPACING.xs,
  },

  meta: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
