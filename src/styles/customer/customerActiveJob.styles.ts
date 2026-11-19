import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 19,
    paddingTop: 20,
    paddingBottom: SPACING.lg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: 14,
  },

  pageTitle: {
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  startedBadge: {
    backgroundColor: '#E1F7E9',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  startedBadgeText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#166534',
  },

  // Timer Card
  timerCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    minHeight: 139,
    paddingHorizontal: SPACING.md,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  timerLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 5,
  },

  timerValue: {
    fontSize: 46,
    lineHeight: 55,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  timerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  // Billing Summary
  billingCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 13,
    marginBottom: 14,
  },

  billingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: 7,
  },

  billingLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },

  billingValue: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
    textAlign: 'right',
  },

  billingDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  // Overtime Request
  overtimeCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
  },

  overtimeTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 9,
  },

  overtimeDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  approveButton: {
    flex: 1,
    height: 43,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  approveText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.surface,
  },

  declineButton: {
    flex: 1,
    height: 43,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  declineText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  decisionResult: {
    minHeight: 43,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },

  decisionText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    textAlign: 'center',
  },

  // Helper Information
  helperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 67,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#D1E6E2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  helperDetails: {
    flex: 1,
    minWidth: 0,
  },

  helperName: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 3,
  },

  helperSubtitle: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },

  // Demo note
  demoNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    textAlign: 'center',
  },

  // Fixed Bottom Actions
  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 19,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.background,
  },

  previewButton: {
    height: 46,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  previewButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
  },

  reportButton: {
    height: 43,
    borderWidth: 1,
    borderColor: '#C9D0CC',
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  reportText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#A61C1C',
  },
});
