
import { StyleSheet } from 'react-native';

import {
  COLORS,
  CUSTOMER_AUTH_COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  headerExtension: {
    height: 45,
    backgroundColor: '#392276',
  },
  mobileInput: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DDD6FE',
    borderWidth: 1,
    borderRadius: 10,
  },

  continueButton: {
    backgroundColor: '#392276',
    borderRadius: 10,
  },
  formPanel: {
  flexGrow: 1,
  backgroundColor: '#F8F6FC',
  borderTopLeftRadius: 28,
  borderTopRightRadius: 28,
  paddingHorizontal: 20,
  paddingTop: 24,
  paddingBottom: 24,
  justifyContent: 'flex-start',
  marginTop: -20,
},
  safeArea: {
    flex: 1,
    backgroundColor: '#392276',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
  },
  brandName: {
    fontSize: 23,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.primary,
    marginBottom: 56,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  form: {
    flexGrow: 1,
    gap: SPACING.lg,
  },
  customerSafeArea: {
    backgroundColor: CUSTOMER_AUTH_COLORS.white,
  },
  customerFormPanel: {
    backgroundColor: CUSTOMER_AUTH_COLORS.white,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    marginTop: 0,
  },
  customerBrand: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.extrabold,
    color: CUSTOMER_AUTH_COLORS.navy,
    marginBottom: 8,
  },
  customerIllustrationBox: {
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  customerInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
    borderRadius: 12,
    padding: 12,
  },
  customerInfoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: CUSTOMER_AUTH_COLORS.navy,
  },
  customerIllustrationCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  customerShieldBadge: {
    position: 'absolute',
    right: 12,
    bottom: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: CUSTOMER_AUTH_COLORS.white,
  },
  customerBackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.extrabold,
    color: CUSTOMER_AUTH_COLORS.navy,
    marginBottom: 4,
  },
  customerSubtitle: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  customerMobileInput: {
    backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
    borderColor: '#E2E4EC',
    borderRadius: 12,
  },
  customerActions: {
    marginTop: 'auto',
    gap: 12,
    paddingTop: 16,
  },
  customerContinueButton: {
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellow,
    borderRadius: 12,
  },
  customerBackText: {
    color: CUSTOMER_AUTH_COLORS.navy,
    fontWeight: FONT_WEIGHT.bold,
  },
  backButton: {
    alignSelf: 'center',
    paddingVertical: SPACING.sm,
  },
  backText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: '#6D4DB3',
  },
});
