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
        backgroundColor: COLORS.background,
    },

    header: {
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.sm,
        backgroundColor: COLORS.background,
    },

    backButton: {
        width: 40,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        marginLeft: SPACING.xs,
    },

    scrollView: {
        flex: 1,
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
        minHeight: 34,
        paddingHorizontal: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: BORDER_RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },

    selectedTaskChip: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    taskChipText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.medium,
        color: COLORS.text,
    },

    selectedTaskChipText: {
        color: COLORS.surface,
        fontWeight: FONT_WEIGHT.semibold,
    },

    bookingTypeRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },

    bookingTypeButton: {
        flex: 1,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        borderRadius: BORDER_RADIUS.full,
    },

    bookingTypeSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    bookingTypeText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
    },

    bookingTypeTextSelected: {
        color: COLORS.surface,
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
        backgroundColor: '#E5EBE4',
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
        backgroundColor: '#D5DDD4',
    },

    mapVerticalTwo: {
        position: 'absolute',
        left: '48%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#D5DDD4',
    },

    mapVerticalThree: {
        position: 'absolute',
        left: '74%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#D5DDD4',
    },

    mapHorizontal: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '55%',
        height: 2,
        backgroundColor: '#D5DDD4',
    },

    mapPinShadow: {
        width: 25,
        height: 25,
        borderRadius: 13,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },

    mapPin: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: COLORS.primary,
    },

    addressInput: {
        minHeight: 39,
        paddingVertical: SPACING.xs,
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
        textAlignVertical: 'top',
    },

    addressDescription: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    hoursSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    hoursDescription: {
        flex: 1,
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
        width: 38,
        height: 40,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },

    hoursValue: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        minWidth: 20,
        textAlign: 'center',
    },

    estimateCard: {
        backgroundColor: COLORS.surface,
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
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
        color: COLORS.text,
    },

    estimateNote: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    footer: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        backgroundColor: COLORS.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },

    confirmButton: {
        minHeight: 49,
        borderRadius: BORDER_RADIUS.md,
    },
});
