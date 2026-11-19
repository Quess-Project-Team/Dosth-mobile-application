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
        backgroundColor: '#F8F6FC',
    },

    screen: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },

    // MAP

    mapArea: {
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#F8F6FC',
    },

    verticalGridLine: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 1,
        backgroundColor: '#E8E0F4',
    },

    horizontalGridLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: '#E8E0F4',
    },

    routeVertical: {
        position: 'absolute',
        left: '24%',
        top: '67%',
        height: '20%',
        width: 3,
        backgroundColor: '#6D4DB3',
    },

    routeCorner: {
        position: 'absolute',
        left: '24%',
        top: '63%',
        width: 17,
        height: 17,
        borderTopWidth: 3,
        borderLeftWidth: 3,
        borderTopLeftRadius: 17,
        borderColor: '#6D4DB3',
    },

    routeHorizontal: {
        position: 'absolute',
        left: '28%',
        top: '63%',
        width: '35%',
        height: 3,
        backgroundColor: '#6D4DB3',
    },

    helperMarkerOuter: {
        position: 'absolute',
        top: '59%',
        left: '60%',
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#6D4DB3',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },

    helperMarker: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#FFFFFF',
    },

    customerMarkerOuter: {
        position: 'absolute',
        top: '82%',
        left: '21%',
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },

    customerMarker: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#17191D',
    },

    // BOTTOM PANEL

    bottomPanel: {
        flex: 1,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        overflow: 'hidden',
        marginTop: -8,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    panelScroll: {
        flex: 1,
        minHeight: 0,
    },

    panelContent: {
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.md,
    },

    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },

    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
    },

    etaBadge: {
        backgroundColor: '#EEE8FA',
        paddingHorizontal: 13,
        paddingVertical: 6,
        borderRadius: BORDER_RADIUS.full,
    },

    etaText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    // STATUS TRACKER

    statusTracker: {
        flexDirection: 'row',
        gap: SPACING.xs,
        marginBottom: SPACING.md,
    },

    statusItem: {
        flex: 1,
        alignItems: 'center',
        gap: 9,
    },

    statusBar: {
        height: 5,
        width: '100%',
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: '#E5DDF3',
    },

    statusBarActive: {
        backgroundColor: '#6D4DB3',
    },

    statusLabel: {
        fontSize: 11,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },

    // HELPER CARD

    helperCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    avatar: {
        width: 43,
        height: 43,
        borderRadius: 22,
        backgroundColor: '#EEE8FA',
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    helperInfo: {
        flex: 1,
        minWidth: 0,
    },

    helperName: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 3,
    },

    helperMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 3,
    },

    helperMetaText: {
        fontSize: 11,
        color: COLORS.textSecondary,
    },

    profileLink: {
        fontSize: 11,
        color: '#6D4DB3',
        textDecorationLine: 'underline',
    },

    // SAMPLE START OTP

    otpCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.md,
    },

    otpTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: SPACING.md,
    },

    otpRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },

    otpBox: {
        width: 49,
        height: 54,
        borderWidth: 1,
        backgroundColor: '#F8F6FC',
        borderColor: '#CBBBEA',
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    otpDigit: {
        fontSize: 25,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
    },

    otpDescription: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.textSecondary,
    },

    // DEMO NOTICE

    demoNotice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm,
        paddingHorizontal: SPACING.xs,
    },

    demoNoticeText: {
        flex: 1,
        fontSize: 11,
        lineHeight: 16,
        color: COLORS.textSecondary,
    },

    // FIXED BOTTOM ACTIONS

    footer: {
        gap: SPACING.sm,
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.sm,
        backgroundColor: '#F8F6FC',
        borderTopWidth: 0,
        borderTopColor: COLORS.border,
    },

    previewJobButton: {
        minHeight: 46,
        paddingHorizontal: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        backgroundColor: '#EEE8FA',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
    },

    previewJobButtonText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
        textAlign: 'center',
    },

    footerActionsRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },

    callButton: {
        flex: 1,
        minHeight: 43,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#392276',
        borderColor: '#392276',
    },

    callButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#FFFFFF',
    },

    cancelButton: {
        flex: 1,
        minHeight: 43,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
    },

    cancelButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.error,
    },
});
