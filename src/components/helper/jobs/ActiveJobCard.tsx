import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../../constants/theme';

export default function ActiveJobCard() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Active job
      </Text>

      <Text style={styles.sectionSubtitle}>
        Your current job and updates
      </Text>

      <View style={styles.card}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyIconText}>⌂</Text>
        </View>

        <Text style={styles.emptyTitle}>
          No active job
        </Text>

        <Text style={styles.emptyText}>
          Your ongoing service details will appear here once
          you receive and accept a job.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.xl,
  },

  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },

  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },

  emptyIconText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xl,
  },

  emptyTitle: {
    textAlign: 'center',
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  emptyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
});