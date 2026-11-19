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

    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.xl,
    },

    headerTitle: {
        fontSize: 26,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
        marginBottom: SPACING.lg,
    },

    // Rounded segmented control
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#EEE8FA',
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
        backgroundColor: '#392276',
        borderWidth: 1,
        borderColor: '#392276',
    },

    tabText: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.medium,
        color: '#6B6478',
    },

    selectedTabText: {
        fontWeight: FONT_WEIGHT.bold,
        color: '#FFFFFF',
    },

    // Empty bookings card
    emptyState: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: '#E5DDF3',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xl,
    },

    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: BORDER_RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EEE8FA',
        marginBottom: SPACING.md,
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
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
        gap: 12,
    },

    activityCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBBBEA',
        borderRadius: 15,
        paddingHorizontal: 14,
        paddingVertical: 13,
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
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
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
        color: COLORS.text,
    },

});
