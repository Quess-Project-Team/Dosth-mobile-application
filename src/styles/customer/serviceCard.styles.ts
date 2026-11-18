
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  wrapper: {
    width: '48%',
  },

  card: {
    flex: 1,
    minHeight: 120,
    justifyContent: 'space-between',
    borderRadius: BORDER_RADIUS.lg,
  },

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },

  rate: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
});
