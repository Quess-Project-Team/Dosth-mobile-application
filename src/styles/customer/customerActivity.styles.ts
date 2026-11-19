import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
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
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },

  // Rounded segmented control
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },

  selectedTab: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  tabText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },

  selectedTabText: {
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  // Empty bookings card
  emptyState: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xl,
  },

  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
    marginBottom: SPACING.md,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    maxWidth: 280,
  },

activityList: {
  gap: 12,
},

activityCard: {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 15,
  paddingHorizontal: 14,
  paddingVertical: 13,
},

activityHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  marginBottom: 7,
},

serviceName: {
  flexShrink: 1,
  fontSize: 14,
  fontWeight: FONT_WEIGHT.semibold,
  color: COLORS.text,
},

statusBadge: {
  borderRadius: 18,
  paddingHorizontal: 10,
  paddingVertical: 5,
},

statusText: {
  fontSize: 11,
  fontWeight: FONT_WEIGHT.semibold,
},

activityDetails: {
  fontSize: 12,
  lineHeight: 18,
  color: COLORS.textSecondary,
  marginBottom: 5,
},

activityFooter: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
},

activitySummary: {
  flex: 1,
  fontSize: 12,
  lineHeight: 17,
  color: COLORS.textSecondary,
},

activityAmount: {
  fontSize: 14,
  fontWeight: FONT_WEIGHT.bold,
  color: COLORS.text,
},

});
