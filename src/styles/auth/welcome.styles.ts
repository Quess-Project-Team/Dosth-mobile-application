
import { StyleSheet } from 'react-native';

import {
  COLORS,
  CUSTOMER_AUTH_COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  roleMessage: {
  marginTop: 18,
  marginBottom: 18,
  fontSize: 14,
  fontWeight: '700',
  color: '#392276',
  textAlign: 'center',
  lineHeight: 20,
},
  illustrationContainer: {
    backgroundColor: '#392276',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  illustration: {
    width: '100%',
    height: 220,
  },
  loginButton: {
    backgroundColor: '#392276',
    borderRadius: 10,
  },
  customerHero: {
    minHeight: 360,
    position: 'relative',
    backgroundColor: CUSTOMER_AUTH_COLORS.navy,
    overflow: 'hidden',
  },
  customerHeroImage: {
    position: 'absolute',
    top: -20,
    left: 0,
    right: 0,
    width: '100%',
    height: 450,
  },
  customerHeroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(21, 22, 41, 0.42)',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 36,
  },
  customerBrand: {
    fontSize: 20,
    fontWeight: '800',
    color: CUSTOMER_AUTH_COLORS.white,
    letterSpacing: 0.4,
  },
  customerHeadline: {
    fontSize: 28,
    fontWeight: '800',
    color: CUSTOMER_AUTH_COLORS.white,
    lineHeight: 34,
  },
  customerFormPanel: {
    flexGrow: 1,
    backgroundColor: CUSTOMER_AUTH_COLORS.white,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingHorizontal: 16,
    paddingTop: 20,
    marginTop: 0,
  },
  customerHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: CUSTOMER_AUTH_COLORS.navy,
    marginBottom: 4,
  },
  customerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 18,
  },
  customerRoleContainer: {
    backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
  },
  customerSelectedRole: {
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
    borderColor: CUSTOMER_AUTH_COLORS.primaryYellow,
  },
  customerSelectedRoleText: {
    color: CUSTOMER_AUTH_COLORS.navy,
  },
  customerTrustList: {
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
    borderRadius: 12,
    padding: 14,
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  customerTrustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerTrustItem: {
    fontSize: 13,
    fontWeight: '600',
    color: CUSTOMER_AUTH_COLORS.navy,
  },
  customerLoginButton: {
    backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellow,
    borderRadius: 12,
  },
  customerLoginButtonText: {
    color: CUSTOMER_AUTH_COLORS.navy,
    fontWeight: '700',
  },
  customerCreateButton: {
    backgroundColor: CUSTOMER_AUTH_COLORS.white,
    borderColor: '#E2E4EC',
    borderRadius: 12,
  },
  customerActions: {
    marginTop: 'auto',
    gap: 12,
    paddingBottom: 20,
  },
  customerCreateButtonText: {
    color: CUSTOMER_AUTH_COLORS.navy,
    fontWeight: '700',
  },

  formPanel: {
    flexGrow: 1,
    backgroundColor: '#F8F6FC',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },

  safeArea: {
    flex: 1,
    backgroundColor: '#392276',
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
    fontSize: 30,
    lineHeight: 36,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  subtitle: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },

  roleContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEE8FA',
    borderRadius: 14,
    padding: 4,
    marginBottom: 0,
  },
  roleButton: {
    flex: 1,
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 8,
  },

  selectedRole: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },

  roleText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: '#6B7280',
    textAlign: 'center',
  },

  selectedRoleText: {
    fontWeight: FONT_WEIGHT.bold,
    color: '#392276',
  },

  actions: {
  gap: SPACING.sm,
},

  createAccountButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#6D4DB3',
    borderRadius: 10,
  },

  createAccountText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: '#392276',
  },
});
