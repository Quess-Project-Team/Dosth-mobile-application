
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '../../common/AppButton';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface QuickBookingCardProps {
  onBookNowPress: () => void;
}

export default function QuickBookingCard({
  onBookNowPress,
}: QuickBookingCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Need someone now?
      </Text>

      <Text style={styles.description}>
        Find a verified helper nearby.
        Review the service details before booking.
      </Text>

      <AppButton
        title="Book now"
        onPress={onBookNowPress}
        variant="outline"
        size="medium"
        fullWidth
        style={styles.bookButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.surface,
  },

  description: {
    fontSize: 13,
    lineHeight: 19,
    color: '#E3F5F1',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },

  bookButton: {
    minHeight: 46,
    borderRadius: BORDER_RADIUS.md,
  },
});
