
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  wrapper: {
    width: '31%',
  },

card: {
    flex: 1,
    minHeight: 132,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.lg,
},

iconContainer: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: '#EDE5FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
},

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#392276',
    marginBottom: 3,
  },

  rate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B6478',
  },
});
