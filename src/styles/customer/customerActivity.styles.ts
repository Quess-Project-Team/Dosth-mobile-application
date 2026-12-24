import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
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

    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.xl,
    },

    headerTitle: {
        fontSize: 26,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#151629',
    },

    // Rounded segmented control
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F2F6',
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.xs,
        marginBottom: SPACING.lg,
    },

    tab: {
        flex: 1,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BORDER_RADIUS.sm,
    },

    selectedTab: {
        backgroundColor: '#FFF2C2',
    },

    tabText: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.medium,
        color: '#5F667A',
    },

    selectedTabText: {
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },

    // Empty bookings card
    emptyState: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        paddingHorizontal: SPACING.md,
        paddingVertical: 40,
    },

    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: BORDER_RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF8DF',
        marginBottom: SPACING.md,
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        textAlign: 'center',
    },

    emptyDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginTop: SPACING.sm,
        maxWidth: 280,
    },

    activityList: {
        gap: 10,
    },

    activityCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E4EC',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },

    activityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginBottom: 7,
    },

    serviceName: {
        flexShrink: 1,
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },

    statusBadge: {
        borderRadius: 18,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },

    statusText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.semibold,
    },

    activityDetails: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.textSecondary,
        marginBottom: 5,
    },

    activityFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },

    activitySummary: {
        flex: 1,
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    activityAmount: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },

});
