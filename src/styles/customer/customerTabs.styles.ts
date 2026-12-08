
import { StyleSheet } from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  COMPONENT_SIZES,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: COMPONENT_SIZES.bottomNavigationHeight + 12,
    paddingTop: 4,
    paddingBottom: 6,
  },

  tabLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    display: 'flex',
    marginTop: 2,
  },
});
