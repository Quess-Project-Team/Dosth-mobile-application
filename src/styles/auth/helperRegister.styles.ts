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
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
    },
    headerBlock: {
        marginBottom: 16,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    helperBadge: {
        backgroundColor: '#FFF8DF',
        borderWidth: 1,
        borderColor: '#FFC619',
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    helperBadgeText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        letterSpacing: 0.5,
    },
    registerInput: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
        borderWidth: 1,
        borderRadius: 12,
    },
    registerButton: {
        backgroundColor: '#FFC619',
        borderRadius: 12,
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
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
        color: '#151629',
        marginBottom: SPACING.xl,
    },
    title: {
        fontSize: 22,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#151629',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: FONT_SIZE.sm,
        color: '#5F667A',
        marginBottom: 4,
        lineHeight: 20,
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
        color: '#5F667A',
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
        color: '#151629',
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
    },
    termsText: {
        color: '#5F667A',
        fontSize: FONT_SIZE.xs,
        textAlign: 'center',
        lineHeight: 18,
        marginTop: SPACING.xl,
    },
    termsLink: {
        color: '#151629',
        fontSize: FONT_SIZE.xs,
        fontWeight: FONT_WEIGHT.bold,
        textDecorationLine: 'underline',
    },
});
