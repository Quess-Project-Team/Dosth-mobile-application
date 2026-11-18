
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingBottom: SPACING.lg,
  },

  mainContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  servicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },

  hourlyRateLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: SPACING.md,
  },
});
