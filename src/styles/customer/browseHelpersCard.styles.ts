
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

export const styles = StyleSheet.create({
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
