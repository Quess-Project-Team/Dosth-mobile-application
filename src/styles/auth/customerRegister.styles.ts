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
        height: 20,
        backgroundColor: CUSTOMER_AUTH_COLORS.navy,
    },
    formPanel: {
        flexGrow: 1,
        backgroundColor: CUSTOMER_AUTH_COLORS.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
        marginTop: -20,
    },
    registerInput: {
        backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
        borderColor: '#E2E4EC',
        borderWidth: 1,
        borderRadius: 12,
    },
    mobileInput: {
        minHeight: 50,
        backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: 15,
        color: CUSTOMER_AUTH_COLORS.navy,
    },
    registerButton: {
        backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellow,
        borderRadius: 12,
    },
    safeArea: {
        flex: 1,
        backgroundColor: CUSTOMER_AUTH_COLORS.navy,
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
        backgroundColor: '#F8F6FC',
    },

    brandName: {
        fontSize: 23,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
        marginBottom: SPACING.xl,
    },

    title: {
        fontSize: FONT_SIZE.xl,
        fontWeight: FONT_WEIGHT.extrabold,
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },

    subtitle: {
        fontSize: FONT_SIZE.sm,
        color: COLORS.textSecondary,
        marginBottom: SPACING.lg,
        lineHeight: 21,
    },

    form: {
        gap: SPACING.md,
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
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },

    visibilityText: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
    },

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        marginTop: SPACING.sm,
    },

    loginText: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.sm,
    },

    loginLink: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
    },

    termsText: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.xs,
        textAlign: 'center',
        lineHeight: 18,
        marginTop: SPACING.xl,
    },
    termsLink: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.xs,
        fontWeight: FONT_WEIGHT.bold,
        textDecorationLine: 'underline',
    },
});
