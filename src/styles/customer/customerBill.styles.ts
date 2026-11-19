import { StyleSheet } from 'react-native';

import {
  COLORS,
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },

  title: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  statusBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },

  statusText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
  },

  billCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    marginBottom: 18,
  },

  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 11,
  },

  billLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  billValue: {
    fontSize: 13,
    color: COLORS.text,
    textAlign: 'right',
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 1,
    marginBottom: 12,
  },

  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  totalLabel: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  totalAmount: {
    fontSize: 23,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  billNote: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 10,
  },

  paymentOptions: {
    gap: 9,
  },

  paymentOption: {
    minHeight: 48,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#C9D0CC',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  selectedPaymentOption: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  paymentLabel: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.medium,
  },

  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#B9C2BD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioOuterSelected: {
    borderColor: COLORS.primary,
    borderWidth: 3,
  },

  radioInner: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },

  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: COLORS.background,
  },

  paymentNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 13,
  },

  payButton: {
    height: 48,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  payButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
  },

  // Temporary test button.
  // Not part of the approved production design.
  previewRatingButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
  },

  previewRatingText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: FONT_WEIGHT.semibold,
  },

  disputeButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },

  disputeText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  disputeLink: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },

  previewNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 10,
  },
});
