import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';
export const styles = StyleSheet.create({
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
        backgroundColor: COLORS.background,
    },

    keyboardView: {
        flex: 1,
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
        gap: SPACING.xs,
    },

    visibilityButton: {
        alignSelf: 'flex-end',
        paddingVertical: SPACING.xs,
        paddingHorizontal: SPACING.sm,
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
        color: COLORS.primary,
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
});
