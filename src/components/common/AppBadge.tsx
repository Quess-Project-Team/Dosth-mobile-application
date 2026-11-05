import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

type BadgeVariant =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

interface AppBadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const BADGE_COLORS = {
  success: {
    background: COLORS.successLight,
    text: COLORS.success,
  },
  warning: {
    background: COLORS.warningLight,
    text: COLORS.warning,
  },
  error: {
    background: COLORS.errorLight,
    text: COLORS.error,
  },
  info: {
    background: COLORS.infoLight,
    text: COLORS.info,
  },
  neutral: {
    background: COLORS.surfaceSecondary,
    text: COLORS.textSecondary,
  },
};

export default function AppBadge({
  label,
  variant = 'neutral',
  style,
}: AppBadgeProps) {
  const colors = BADGE_COLORS[variant];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.background },
        style,
      ]}
    >
      <Text style={[styles.label, { color: colors.text }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  label: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
});