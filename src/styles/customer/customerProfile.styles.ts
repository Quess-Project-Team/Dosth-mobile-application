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
  },

  content: {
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

  profileCard: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#CBBBEA',
  borderRadius: BORDER_RADIUS.lg,
  padding: SPACING.lg,
  alignItems: 'center',
  marginBottom: SPACING.xl,
},

  avatar: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#EEE8FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

 customerName: {
  fontSize: FONT_SIZE.lg,
  fontWeight: FONT_WEIGHT.bold,
  color: '#392276',
  textAlign: 'center',
},

  customerPhone: {
  fontSize: FONT_SIZE.sm,
  color: '#6D4DB3',
  marginTop: SPACING.xs,
  textAlign: 'center',
},

  sectionTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  detailsCard: {
  backgroundColor: '#FFFFFF',
  borderRadius: BORDER_RADIUS.lg,
  borderWidth: 1.5,
  borderColor: '#CBBBEA',
  paddingHorizontal: SPACING.md,
  marginBottom: SPACING.lg,
},

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },

  detailIcon: {
  width: 40,
  height: 40,
  borderRadius: BORDER_RADIUS.md,
  backgroundColor: '#EEE8FA',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: SPACING.md,
},

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },

  detailValue: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  rowDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginLeft: 56,
  },

  logoutButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.errorLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: BORDER_RADIUS.md,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.error,
  },

  disabledButton: {
    opacity: 0.6,
  },
});
