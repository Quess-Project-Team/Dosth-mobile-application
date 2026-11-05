
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface BrowseHelpersCardProps {
  onPress: () => void;
}

export default function BrowseHelpersCard({
  onPress,
}: BrowseHelpersCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Browse helpers"
    >
      <AppCard
        style={styles.card}
        padding={12}
        bordered
        elevated={false}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name="people-outline"
            size={22}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Browse helpers
          </Text>

          <Text style={styles.description}>
            Explore helper profiles and reviews.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color={COLORS.primary}
        />
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    minHeight: 72,
    borderRadius: BORDER_RADIUS.lg,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textContainer: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  description: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
});
