import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../constants/theme';

interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: number;
  showValue?: boolean;
  maxRating?: number;
  emptyColor?: string;
}

export default function RatingStars({
  rating,
  onRatingChange,
  size = 22,
  showValue = false,
  maxRating = 5,
  emptyColor = COLORS.border,
}: RatingStarsProps) {
  const safeRating = Math.max(0, Math.min(rating, maxRating));

  return (
    <View style={styles.container}>
      <View style={styles.stars}>
        {Array.from({ length: maxRating }, (_, index) => {
          const starValue = index + 1;
          const filled = starValue <= Math.round(safeRating);

          return (
            <Pressable
              key={starValue}
              disabled={!onRatingChange}
              onPress={() => onRatingChange?.(starValue)}
              accessibilityRole="button"
              accessibilityLabel={`${starValue} star${starValue > 1 ? 's' : ''}`}
              style={styles.starButton}
            >
              <Text
                style={{
                  fontSize: size,
                  color: filled ? COLORS.warning : emptyColor,
                }}
              >
                ★
              </Text>
            </Pressable>
          );
        })}
      </View>

      {showValue && (
        <Text style={styles.value}>
          {safeRating.toFixed(1)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starButton: {
    marginRight: SPACING.xxs,
  },
  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
});