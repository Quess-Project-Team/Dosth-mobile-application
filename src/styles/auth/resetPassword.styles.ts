
import { StyleSheet } from 'react-native';

import {
    COLORS,
    CUSTOMER_AUTH_COLORS,
    SPACING,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    successButton: {
        backgroundColor: '#392276',
        borderRadius: 10,
    },
    successIconContainer: {
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 20,
},
    resetButton: {
        backgroundColor: '#392276',
        borderRadius: 10,
    },
    resetInput: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DDD6FE',
        borderWidth: 1,
        borderRadius: 10,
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
    },
    customerBrand: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.extrabold,
        color: CUSTOMER_AUTH_COLORS.navy,
        marginBottom: 8,
    },
    customerIllustrationBox: {
        height: 130,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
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
        marginBottom: 12,
    },
    customerMobileBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    customerMobileText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: CUSTOMER_AUTH_COLORS.navy,
    },
    customerInput: {
        backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
        borderColor: '#E2E4EC',
        borderRadius: 12,
    },
    customerActions: {
        marginTop: 'auto',
        gap: 12,
        paddingTop: 16,
    },
    customerResetButton: {
        backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellow,
        borderRadius: 12,
    },
    customerBackRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    customerBackText: {
        color: CUSTOMER_AUTH_COLORS.navy,
    },
    formPanel: {
        flexGrow: 1,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 24,
    },
    successSubtitle: {
  textAlign: 'center',
  width: '88%',
  color: '#6B6478',
  fontSize: FONT_SIZE.sm,
  lineHeight: 24,
  marginBottom: 0,
},
    successTitle: {
  textAlign: 'center',
  width: '100%',
  color: '#392276',
  fontSize: 22,
  lineHeight: 30,
  fontWeight: FONT_WEIGHT.extrabold,
  marginBottom: 14,
},
    safeArea: {
        flex: 1,
        backgroundColor: '#392276',
    },
    resetSafeArea: {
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
        marginBottom: SPACING.lg,
    },
    mobileText: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        marginBottom: SPACING.lg,
    },
    form: {
        gap: SPACING.lg,
    },
    passwordField: {
        position: 'relative',
    },
    passwordInput: {
        paddingRight: 56,
    },
    visibilityButton: {
        position: 'absolute',
        right: 8,
        top: 24,
        width: 44,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    visibilityText: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
    },
    backButton: {
        alignSelf: 'center',
        paddingVertical: SPACING.sm,
    },
    backText: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
    },
    successContainer: {
  flex: 1,
  backgroundColor: '#F8F6FC',
  borderTopLeftRadius: 22,
  borderTopRightRadius: 22,
  paddingHorizontal: 20,
  paddingTop: 28,
  paddingBottom: 24,
},
successContent: {
  alignItems: 'center',
  marginTop: 28,
},

successButtonWrap: {
  width: '100%',
  marginTop: 36,
},
});
