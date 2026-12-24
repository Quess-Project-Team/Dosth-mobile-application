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
    backgroundColor: '#FFFFFF',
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
    color: '#151629',
    marginBottom: SPACING.lg,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 16,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  customerName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
    textAlign: 'center',
  },

  customerPhone: {
    fontSize: FONT_SIZE.sm,
    color: '#5F667A',
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
    marginBottom: SPACING.md,
  },

  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E4EC',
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
    borderRadius: 20,
    backgroundColor: '#F1F2F6',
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
    color: '#151629',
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
    backgroundColor: '#FCEFEB',
    borderWidth: 1,
    borderColor: '#F7D7D0',
    borderRadius: BORDER_RADIUS.md,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.bold,
    color: '#C62828',
  },

  disabledButton: {
    opacity: 0.6,
  },
});
