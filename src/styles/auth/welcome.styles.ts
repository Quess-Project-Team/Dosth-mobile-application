
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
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
