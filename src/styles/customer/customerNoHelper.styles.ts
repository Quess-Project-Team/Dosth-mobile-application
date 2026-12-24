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
        backgroundColor: '#FFFFFF',
    },

    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.lg,
    },

    mainContent: {
        alignItems: 'stretch',
        paddingBottom: SPACING.lg,
    },

    illustrationContainer: {
        width: '100%',
        backgroundColor: '#FFF8DF',
        borderRadius: 20,
        paddingVertical: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.lg,
    },

    outerCircle: {
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: '#FFF0B8',
        alignItems: 'center',
        justifyContent: 'center',
    },

    middleCircle: {
        width: 136,
        height: 136,
        borderRadius: 68,
        backgroundColor: '#FFE58F',
        alignItems: 'center',
        justifyContent: 'center',
    },

    innerCircle: {
        width: 92,
        height: 92,
        borderRadius: 46,
        backgroundColor: '#FFC619',
        alignItems: 'center',
        justifyContent: 'center',
    },

    unavailableIcon: {
        position: 'absolute',
        bottom: 12,
        right: 8,
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#FDE8E8',
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 24,
        lineHeight: 30,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        textAlign: 'left',
        marginBottom: SPACING.sm,
    },

    description: {
        fontSize: FONT_SIZE.sm,
        lineHeight: 22,
        color: COLORS.textSecondary,
        textAlign: 'left',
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
        alignSelf: 'center',
        gap: SPACING.sm,
        backgroundColor: '#FFF8DF',
        borderWidth: 1,
        borderColor: '#FFE082',
        borderRadius: BORDER_RADIUS.full,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md,
    },

    paymentText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
    },

    demoNotice: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.textSecondary,
        textAlign: 'center',
        maxWidth: 320,
    },

    actions: {
        marginTop: 'auto',
        paddingTop: SPACING.md,
        gap: SPACING.sm,
    },

    primaryButton: {
        minHeight: 50,
        borderRadius: 12,
        backgroundColor: '#FFC619',
    },

    secondaryButton: {
        minHeight: 50,
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
        alignItems: 'center',
        justifyContent: 'center',
    },

    secondaryButtonText: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
    },

    homeButton: {
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },

    homeButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
    },
});
