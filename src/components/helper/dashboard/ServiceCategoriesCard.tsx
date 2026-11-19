import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

interface ServiceCategoriesCardProps {
  categories: string[];
}

export default function ServiceCategoriesCard({
  categories,
}: ServiceCategoriesCardProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headingContainer}>
        <View style={styles.headingAccent} />
        <Text style={styles.sectionTitle}>Service categories</Text>
      </View>

      <Text style={styles.sectionSubtitle}>
        Your approved specialties
      </Text>

      <View style={styles.card}>
        {categories.length > 0 ? (
          categories.map((category, index) => (
            <View
              key={category}
              style={[
                styles.categoryItem,
                index === categories.length - 1 && styles.lastCategoryItem,
              ]}
            >
              <View style={styles.categoryIcon}>
                <View style={styles.categoryDot} />
              </View>

              <Text style={styles.categoryText}>{category}</Text>

              <View style={styles.approvedBadge}>
                <Text style={styles.approvedText}>Approved</Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <View style={styles.emptyDot} />
            </View>

            <Text style={styles.emptyText}>
              Your approved service categories will appear here.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.xl,
  },

  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  headingAccent: {
    width: 4,
    height: 20,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
    marginLeft: SPACING.sm + 4,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    ...SHADOWS.small,
  },

  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },

  lastCategoryItem: {
    borderBottomWidth: 0,
  },

  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  categoryText: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
  },

  approvedBadge: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
  },

  approvedText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },

  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  emptyDot: {
    width: 8,
    height: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
  },

  emptyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
});