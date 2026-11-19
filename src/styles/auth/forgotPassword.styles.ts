
import { StyleSheet } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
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
  borderTopLeftRadius: 22,
  borderTopRightRadius: 22,
  paddingHorizontal: 20,
  paddingTop: 24,
  paddingBottom: 24,
  justifyContent: 'center',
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
    gap: SPACING.lg,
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
