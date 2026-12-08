import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';
export const styles = StyleSheet.create({
    formPanel: {
        flexGrow: 1,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 24,
    },
    registerInput: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DDD6FE',
        borderWidth: 1,
        borderRadius: 10,
    },
    registerButton: {
        backgroundColor: '#392276',
        borderRadius: 10,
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
    passwordInput: {
        paddingRight: 56,
    },
    visibilityText: {
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
    },
    servicesSection: {
        gap: SPACING.xs,
    },
    sectionLabel: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
        color: COLORS.text,
    },
    sectionHint: {
        fontSize: FONT_SIZE.xs,
        color: COLORS.textSecondary,
    },
    serviceGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
        marginTop: SPACING.sm,
    },
    serviceChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DDD6FE',
    },
    selectedChip: {
        backgroundColor: '#6D4DB3',
        borderColor: '#6D4DB3',
    },
    serviceText: {
        fontSize: FONT_SIZE.sm,
        color: '#392276',
    },
    selectedServiceText: {
        color: '#FFFFFF',
        fontWeight: FONT_WEIGHT.bold,
    },
    errorText: {
        color: COLORS.error,
        fontSize: FONT_SIZE.xs,
        marginTop: SPACING.xs,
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
