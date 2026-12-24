import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';
export const styles = StyleSheet.create({
    mapPinCenter: {
        ...StyleSheet.absoluteFill,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    header: {
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        backgroundColor: '#FFFFFF',
    },


    backButton: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },

    headerTitle: {
        flex: 1,
        minWidth: 0,
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        marginLeft: SPACING.xs,
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.xs,
        paddingBottom: SPACING.lg,
    },

    section: {
        marginBottom: SPACING.md,
    },

    sectionTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },

    taskGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },

    taskChip: {
        minHeight: 48,
        maxWidth: '100%',
        paddingHorizontal: 15,
        paddingVertical: SPACING.sm,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: BORDER_RADIUS.full,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        backgroundColor: '#FFFFFF',
    },

    selectedTaskChip: {
        backgroundColor: '#151629',
        borderColor: '#151629',
    },

    taskChipText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.medium,
        color: '#151629',
    },

    selectedTaskChipText: {
        color: '#FFFFFF',
        fontWeight: FONT_WEIGHT.semibold,
    },

    bookingTypeRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },

    bookingTypeButton: {
        flex: 1,
        minHeight: 48,
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.xs,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E4EC',
        backgroundColor: '#FFFFFF',
        borderRadius: BORDER_RADIUS.full,
    },

    bookingTypeSelected: {
        backgroundColor: '#151629',
        borderColor: '#151629',
    },

    bookingTypeText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
    },

    bookingTypeTextSelected: {
        color: '#FFFFFF',
    },

    scheduleFields: {
        marginTop: SPACING.sm,
        gap: SPACING.sm,
    },

    scheduleInput: {
        minHeight: 43,
        paddingHorizontal: SPACING.md,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        fontSize: FONT_SIZE.sm,
        color: COLORS.text,
    },

    mapPreview: {
        height: 86,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#D6C8EE',
        overflow: 'hidden',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },

    mapVerticalOne: {
        position: 'absolute',
        left: '23%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#B9A5E0',
    },

    mapVerticalTwo: {
        position: 'absolute',
        left: '48%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#B9A5E0',
    },

    mapVerticalThree: {
        position: 'absolute',
        left: '74%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#B9A5E0',
    },

    mapHorizontal: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '55%',
        height: 2,
        backgroundColor: '#B9A5E0',
    },

    mapPinShadow: {
        width: 25,
        height: 25,
        borderRadius: 13,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        zIndex: 2,
    },

    mapPin: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#151629',
    },

    addressInput: {
        minHeight: 54,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E4EC',
        borderRadius: 10,
        textAlignVertical: 'top',
    },

    addressDescription: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    hoursSection: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    hoursDescription: {
        flex: 1,
        minWidth: 140,
    },

    hoursSubtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    hoursControl: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },

    hoursButton: {
        width: 48,
        height: 48,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },

    hoursValue: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        minWidth: 20,
        textAlign: 'center',
    },

    estimateCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        padding: SPACING.md,
    },

    estimateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.sm,
        gap: SPACING.sm,
    },

    estimateLabel: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    estimateValue: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.medium,
        color: COLORS.text,
    },

    estimateDivider: {
        height: 1,
        backgroundColor: COLORS.divider,
        marginBottom: SPACING.sm,
    },

    totalLabel: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
    },

    totalAmount: {
        fontSize: 17,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#151629',
    },

    estimateNote: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    footer: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.sm,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E8E0F2',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },

    confirmButton: {
        minHeight: 52,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#151629',
    },
});
