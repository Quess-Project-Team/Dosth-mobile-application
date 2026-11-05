import React, { ReactNode } from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';

interface AppCardProps {
  children: ReactNode;
  style?: ViewStyle;
  padding?: number;
  bordered?: boolean;
  elevated?: boolean;
}

export default function AppCard({
  children,
  style,
  padding = SPACING.md,
  bordered = true,
  elevated = false,
}: AppCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          padding,
          borderWidth: bordered ? 1 : 0,
          elevation: elevated ? SHADOWS.small.elevation : 0,
        },
        elevated && SHADOWS.small,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
});