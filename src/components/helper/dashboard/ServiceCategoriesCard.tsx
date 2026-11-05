import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface ServiceCategoriesCardProps {
  categories: string[];
}

export default function ServiceCategoriesCard({
  categories,
}: ServiceCategoriesCardProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Service categories
      </Text>

      <Text style={styles.sectionSubtitle}>
        Your approved specialties
      </Text>

      <View style={styles.card}>
        {categories.length > 0 ? (
          categories.map((category) => (
            <View key={category} style={styles.categoryItem}>
              <Text style={styles.categoryText}>
                {category}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>
            Your approved service categories will appear here.
          </Text>
        )}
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
    padding: SPACING.md,
  },

  categoryItem: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  categoryText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
  },

  emptyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
});