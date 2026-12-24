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
    backgroundColor: '#FFFFFF',
  },

  scrollView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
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

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pageTitle: {
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#151629',
  },

  startedBadge: {
    backgroundColor: '#FFF8DF',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  startedBadgeText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#151629',
  },

  heroBanner: {
    width: '100%',
    aspectRatio: 16 / 7,
    borderRadius: 16,
    backgroundColor: '#FFF8DF',
    borderWidth: 1,
    borderColor: '#FFE8A3',
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  heroAccentTopRight: {
    position: 'absolute',
    top: -18,
    right: -18,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF2C2',
  },

  heroAccentBottomLeft: {
    position: 'absolute',
    bottom: -20,
    left: -14,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF2C2',
  },

  heroIllustrationGroup: {
    position: 'relative',
    width: 128,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroClipboard: {
    position: 'absolute',
    left: 12,
    width: 52,
    height: 62,
    borderRadius: 12,
    backgroundColor: '#151629',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroClock: {
    position: 'absolute',
    right: 12,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroCheckBadge: {
    position: 'absolute',
    bottom: 2,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0C7D68',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },

  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#E2E4EC',
  },

  progressSegmentActive: {
    backgroundColor: '#0C7D68',
  },

  serviceInfoHeader: {
    marginBottom: 14,
    gap: 2,
  },

  workHeading: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  workSubheading: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  // Timer Card
  timerCard: {
    backgroundColor: '#151629',
    borderRadius: 16,
    minHeight: 132,
    paddingHorizontal: SPACING.md,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  timerLabel: {
    fontSize: 12,
    color: '#D1D5DB',
    marginBottom: 5,
  },

  timerValue: {
    fontSize: 46,
    lineHeight: 55,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#FFFFFF',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  timerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: 4,
  },

  // Billing Summary
  billingCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 14,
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
    fontWeight: FONT_WEIGHT.semibold,
    color: '#151629',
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
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
  },

  overtimeTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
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
    backgroundColor: '#FFC619',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  approveText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  declineButton: {
    flex: 1,
    height: 43,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  declineText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#151629',
  },

  decisionResult: {
    minHeight: 43,
    borderRadius: 10,
    backgroundColor: '#FFF8DF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },

  decisionText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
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
    borderColor: '#E2E4EC',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  helperDetails: {
    flex: 1,
    minWidth: 0,
  },

  helperName: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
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
    paddingHorizontal: 16,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: '#FFFFFF',
  },

  previewButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  previewButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  reportButton: {
    height: 43,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 12,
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
