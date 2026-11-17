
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

  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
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
  marginBottom: 20,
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
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
  },

  createAccountText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
});
