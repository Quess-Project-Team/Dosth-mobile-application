import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import type { KycCategory } from '../../types/kyc';
import { HELPER_COLORS as COLORS } from '../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../constants/theme';

interface CategoryChipSelectorProps {
  categories: KycCategory[];
  selectedIds: number[];
  onToggle: (categoryId: number) => void;
  disabled?: boolean;
}

export default function CategoryChipSelector({
  categories,
  selectedIds,
  onToggle,
  disabled = false,
}: CategoryChipSelectorProps) {
  return (
    <View style={styles.container}>
      {categories.map((category) => {
        const isSelected = selectedIds.includes(category.id);
        return (
          <Pressable
            key={category.id}
            onPress={() => onToggle(category.id)}
            disabled={disabled}
            style={[styles.chip, isSelected && styles.chipSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled }}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>{category.name}</Text>
            {isSelected && (
              <Ionicons name="checkmark-circle" size={16} color={COLORS.onAccent} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  chipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  text: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  textSelected: {
    color: COLORS.onAccent,
  },
});
