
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

    screen: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    // MAP BACKGROUND

    mapArea: {
        flex: 1,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#F7F8FC',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E2E4EC',
    },

    verticalGridLine: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 1,
        backgroundColor: '#E2E4EC',
    },

    horizontalGridLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: '#E2E4EC',
    },

    // RADAR SEARCH CIRCLES

    outerRing: {
        borderWidth: 1.5,
        borderColor: '#D6EFE9',
        alignItems: 'center',
        justifyContent: 'center',
    },

    middleRing: {
        borderWidth: 1.5,
        borderColor: '#99D5C9',
        alignItems: 'center',
        justifyContent: 'center',
    },

    innerRing: {
        borderWidth: 1.5,
        borderColor: '#0C7D68',
        alignItems: 'center',
        justifyContent: 'center',
    },

    centerPinOuter: {
        width: 23,
        height: 23,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#0C7D68',
        borderWidth: 1,
        elevation: 3,
    },

    centerPin: {
        width: 13,
        height: 13,
        borderRadius: 7,
        backgroundColor: '#0C7D68',
    },

    helperDotOne: {
        position: 'absolute',
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#171B1F',
        borderWidth: 1,
        borderColor: COLORS.surface,
        top: '32%',
        left: '22%',
    },

    helperDotTwo: {
        position: 'absolute',
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#171B1F',
        borderWidth: 1,
        borderColor: COLORS.surface,
        top: '15%',
        right: '27%',
    },

    helperDotThree: {
        position: 'absolute',
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#171B1F',
        borderWidth: 1,
        borderColor: COLORS.surface,
        bottom: '9%',
        left: '54%',
    },

    // BOTTOM INFORMATION PANEL

    bottomPanel: {
        width: '100%',
        maxWidth: 600,
        maxHeight: '72%',
        alignSelf: 'center',
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        paddingTop: SPACING.md,
        paddingHorizontal: SPACING.md,
        paddingBottom: SPACING.sm,
    },

    panelScroll: {
        flexGrow: 0,
    },

    panelContent: {
        paddingBottom: SPACING.xs,
    },

    title: {
        fontSize: 20,
        lineHeight: 27,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
        marginBottom: 10,
    },

    description: {
        fontSize: 13,
        lineHeight: 18,
        color: COLORS.textSecondary,
        marginBottom: SPACING.md,
    },

    // PROGRESS BAR

    progressTrack: {
        height: 6,
        width: '100%',
        backgroundColor: '#E6F4F1',
        borderRadius: BORDER_RADIUS.full,
        overflow: 'hidden',
        marginBottom: SPACING.sm,
    },

    progressFill: {
        width: '40%',
        height: '100%',
        backgroundColor: '#0C7D68',
        borderRadius: BORDER_RADIUS.full,
    },

    // SEARCH INFORMATION

    searchInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    searchInfoText: {
        fontSize: 11,
        color: COLORS.textSecondary,
    },

    // BOOKING SUMMARY

    bookingCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md,
    },

    bookingTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        marginBottom: 3,
    },

    bookingSubtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    // DEMO OUTCOME BUTTONS

    demoActions: {
        marginBottom: SPACING.md,
    },

    demoActionsTitle: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
        marginBottom: 4,
    },

    demoActionsDescription: {
        fontSize: 11,
        lineHeight: 16,
        color: COLORS.textSecondary,
        marginBottom: SPACING.sm,
    },

    demoActionsRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },

    demoOutcomeButton: {
        flex: 1,
        minHeight: 43,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.xs,
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
    },

    demoOutcomeText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },

    demoAcceptedButton: {
        backgroundColor: '#392276',
        borderColor: '#392276',
    },

    demoAcceptedText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#FFFFFF',
    },

    // CANCEL ACTION

    cancelButton: {
        minHeight: 47,
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        alignItems: 'center',
        justifyContent: 'center',
    },

    cancelButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },
});
