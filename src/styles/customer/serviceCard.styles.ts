
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  wrapper: {
    width: '31%',
    flexShrink: 0,
  },

  card: {
    flex: 1,
    minHeight: 156,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.lg,
  },

  iconContainer: {
    width: '100%',
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },

  serviceImage: {
    width: '100%',
    height: '100%',
  },

  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#392276',
    textAlign: 'center',
    marginBottom: 4,
    minHeight: 34,
    textAlignVertical: 'center',
    width: '100%',
    lineHeight: 17,
  },

  rate: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B6478',
    textAlign: 'center',
  },
});
