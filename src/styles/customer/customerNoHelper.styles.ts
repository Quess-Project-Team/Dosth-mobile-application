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
        backgroundColor: '#F8F6FC',
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },

    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.lg,
        justifyContent: 'space-between',
    },

    mainContent: {
        alignItems: 'center',
        flexGrow: 1,
        justifyContent: 'center',
        paddingVertical: SPACING.xl,
        transform: [{ translateY: -15 }],
    },

    illustrationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.xl,
    },

    outerCircle: {
        width: 190,
        height: 190,
        borderRadius: 95,
        backgroundColor: '#EEE8FA',
        alignItems: 'center',
        justifyContent: 'center',
    },

    middleCircle: {
        width: 148,
        height: 148,
        borderRadius: 74,
        borderWidth: 1,
        borderColor: '#A78BDA',
        alignItems: 'center',
        justifyContent: 'center',
    },

    innerCircle: {
        width: 105,
        height: 105,
        borderRadius: 53,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    unavailableIcon: {
        position: 'absolute',
        bottom: 16,
        right: 9,
        width: 37,
        height: 37,
        borderRadius: 19,
        backgroundColor: COLORS.error,
        borderWidth: 3,
        borderColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 25,
        lineHeight: 32,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
        textAlign: 'center',
        marginBottom: SPACING.md,
    },

    description: {
        fontSize: FONT_SIZE.sm,
        lineHeight: 22,
        color: COLORS.textSecondary,
        textAlign: 'center',
        maxWidth: 320,
        marginBottom: SPACING.lg,
    },

    searchInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        marginBottom: SPACING.lg,
    },

    searchInfoText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    paymentStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: '#EEE8FA',
        borderRadius: BORDER_RADIUS.full,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md,
    },

    paymentText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },

    demoNotice: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.textSecondary,
        textAlign: 'center',
        maxWidth: 320,
    },

    actions: {
        gap: SPACING.sm,
    },

    primaryButton: {
        minHeight: 50,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#392276',
    },

    secondaryButton: {
        minHeight: 50,
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        alignItems: 'center',
        justifyContent: 'center',
    },

    secondaryButtonText: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },

    homeButton: {
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },

    homeButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#6D4DB3',
    },
});
