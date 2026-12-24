import { StyleSheet } from 'react-native';

import {
  COLORS,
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
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#151629',
  },

  statusBadge: {
    backgroundColor: '#FFF8DF',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },

  statusBadgePaid: {
    backgroundColor: '#E6F4F1',
  },

  statusText: {
    color: '#151629',
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
  },

  statusTextPaid: {
    color: '#0C7D68',
  },

  totalPayableCard: {
    backgroundColor: '#151629',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  totalPayableTextGroup: {
    gap: 4,
  },

  totalPayableLabel: {
    fontSize: 13,
    color: '#D1D5DB',
    fontWeight: FONT_WEIGHT.medium,
  },

  totalPayableAmount: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#FFFFFF',
  },

  totalPayableIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
  },

  billCard: {
    backgroundColor: COLORS.surface,
    borderColor: '#E2E4EC',
    borderWidth: 1,
    borderRadius: 14,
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
    color: '#151629',
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'right',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E4EC',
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
    color: '#151629',
  },

  totalAmount: {
    fontSize: 23,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#151629',
  },

  billNote: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
    marginBottom: 10,
  },

  paymentOptions: {
    gap: 9,
  },

  paymentOption: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  selectedPaymentOption: {
    backgroundColor: '#FFF2C2',
    borderWidth: 1.5,
    borderColor: '#FFC619',
  },

  paymentLabel: {
    fontSize: 14,
    color: '#151629',
    fontWeight: FONT_WEIGHT.medium,
  },

  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioOuterSelected: {
    borderColor: '#FFC619',
    borderWidth: 2,
  },

  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFC619',
  },

  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F2F6',
  },

  paymentNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 13,
  },

  payButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
  },

  payButtonText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  previewRatingButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },

  previewRatingText: {
    color: '#151629',
    fontSize: 13,
    fontWeight: FONT_WEIGHT.semibold,
  },

  disputeButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },

  disputeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  disputeLink: {
    color: '#151629',
    fontWeight: FONT_WEIGHT.bold,
  },

  previewNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 10,
  },
});
