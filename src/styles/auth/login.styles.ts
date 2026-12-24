
import { StyleSheet } from 'react-native';

import {
    COLORS,
    CUSTOMER_AUTH_COLORS,
    SPACING,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

const AUTH_COLORS = {
    primary: '#392276',
    accent: '#6D4DB3',
    background: '#392276',
    panel: '#F8F6FC',
    white: '#FFFFFF',
    roleBackground: '#EEE8FA',
    inputBorder: '#DDD6FE',
    text: '#252034',
    secondaryText: '#6B7280',
};

export const styles = StyleSheet.create({
    // Main screen layout
    safeArea: {
        flex: 1,
        backgroundColor: '#392276',
    },

    keyboardView: {
        flex: 1,
    },

    scrollView: {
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
        backgroundColor: AUTH_COLORS.background,
    },

    // Form panel below purple header
    formPanel: {
        flexGrow: 1,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 0,
        paddingBottom: 24,
        justifyContent: 'flex-start',
        marginTop: -28,
    },
    headerExtension: {
        height: 32,
        backgroundColor: '#392276',
        borderBottomWidth: 0,
    },

    formContent: {
        width: '100%',
    },
    customerHero: {
        height: 248,
        position: 'relative',
        backgroundColor: CUSTOMER_AUTH_COLORS.navy,
    },
    customerHeroImage: {
        width: '100%',
        height: '100%',
    },
    customerHeroOverlay: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(21, 22, 41, 0.45)',
        justifyContent: 'space-between',
        paddingHorizontal: 22,
        paddingTop: 22,
        paddingBottom: 22,
    },
    customerBrand: {
        fontSize: 20,
        fontWeight: '800',
        color: CUSTOMER_AUTH_COLORS.white,
    },
    customerHeadline: {
        fontSize: 26,
        fontWeight: '800',
        color: CUSTOMER_AUTH_COLORS.white,
    },
    customerSubheadline: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 4,
    },
    customerFormPanel: {
        flexGrow: 1,
        backgroundColor: CUSTOMER_AUTH_COLORS.white,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        marginTop: 0,
        paddingTop: 18,
        justifyContent: 'space-between',
    },
    customerRoleContainer: {
        backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
    },
    customerSelectedRole: {
        backgroundColor: CUSTOMER_AUTH_COLORS.primaryYellowLight,
        borderWidth: 0,
        shadowOpacity: 0,
        elevation: 0,
    },
    customerSelectedRoleText: {
        color: CUSTOMER_AUTH_COLORS.navy,
    },
    customerInput: {
        backgroundColor: CUSTOMER_AUTH_COLORS.paleGray,
        borderColor: '#E2E4EC',
        borderRadius: 12,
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
    customerCreateButtonText: {
        color: CUSTOMER_AUTH_COLORS.navy,
        fontWeight: '700',
    },
    customerForgotPasswordText: {
        color: CUSTOMER_AUTH_COLORS.navy,
        fontWeight: '600',
    },

    // Customer / Helper role selector
    roleContainer: {
        flexDirection: 'row',
        backgroundColor: AUTH_COLORS.roleBackground,
        borderRadius: 12,
        padding: 4,
        marginBottom: 18,
    },

    roleButton: {
        flex: 1,
        minHeight: 42,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 9,
    },

    selectedRole: {
        backgroundColor: AUTH_COLORS.white,
        borderWidth: 1,
        borderColor: AUTH_COLORS.inputBorder,
    },

    roleText: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
        color: AUTH_COLORS.secondaryText,
        textAlign: 'center',
    },

    selectedRoleText: {
        fontWeight: FONT_WEIGHT.bold,
        color: AUTH_COLORS.primary,
    },

    // Username and Password
    field: {
        marginBottom: 14,
    },

    inputLabel: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.semibold,
        color: AUTH_COLORS.text,
        marginBottom: 5,
    },

    loginInput: {
        backgroundColor: AUTH_COLORS.white,
        borderColor: AUTH_COLORS.inputBorder,
        borderWidth: 1,
        borderRadius: 10,
        height: 48,
        color: AUTH_COLORS.text,
    },

    passwordContainer: {
        position: 'relative',
        justifyContent: 'center',
    },

    passwordInput: {
        paddingRight: 56,
    },

    eyeButton: {
        position: 'absolute',
        right: 8,
        top: 0,
        height: 48,
        width: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },

    errorText: {
        color: COLORS.error,
        fontSize: FONT_SIZE.xs,
        marginTop: SPACING.xs,
    },

    // Login and registration actions
    footer: {
        width: '100%',
        paddingTop: 6,
        paddingBottom: 12,
    },

    loginButton: {
        backgroundColor: AUTH_COLORS.primary,
        borderRadius: 10,
    },

    createAccountButton: {
        minHeight: 48,
        marginTop: 12,
        backgroundColor: AUTH_COLORS.white,
        borderWidth: 1,
        borderColor: AUTH_COLORS.accent,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },

    createAccountText: {
        color: AUTH_COLORS.primary,
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
    },

    forgotPassword: {
        alignSelf: 'center',
        paddingVertical: 12,
        marginTop: 2,
    },

    linkText: {
        color: AUTH_COLORS.accent,
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.semibold,
        textAlign: 'center',
    },
});
