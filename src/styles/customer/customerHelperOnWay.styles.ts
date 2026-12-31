import { Platform, StyleSheet } from 'react-native';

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

    // MAP

    mapArea: {
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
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
        backgroundColor: '#FFFFFF',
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
        color: '#151629',
    },

    etaBadge: {
        backgroundColor: '#E6F4F1',
        paddingHorizontal: 13,
        paddingVertical: 6,
        borderRadius: BORDER_RADIUS.full,
    },

    etaText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.bold,
        color: '#0C7D68',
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
        backgroundColor: '#E2E4EC',
    },

    statusBarActive: {
        backgroundColor: '#0C7D68',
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
        borderColor: '#E2E4EC',
        borderWidth: 1,
        borderRadius: 14,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    avatar: {
        width: 43,
        height: 43,
        borderRadius: 22,
        backgroundColor: '#F1F2F6',
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },

    helperInfo: {
        flex: 1,
        minWidth: 0,
    },

    helperName: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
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
        color: '#151629',
        textDecorationLine: 'underline',
    },

    // SAMPLE START OTP

    otpCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
        borderWidth: 1,
        borderRadius: 14,
        padding: SPACING.md,
        marginBottom: SPACING.md,
    },

    otpTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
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
        backgroundColor: '#F1F2F6',
        borderColor: '#E2E4EC',
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    otpDigit: {
    // Monospace: the zero is slashed on iOS and most computers.
    fontFamily: Platform.select({ ios: 'Menlo', web: 'Menlo, Consolas, monospace', default: 'monospace' }),
        fontSize: 25,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#151629',
    },

    arrivedBanner: {
        width: '100%',
        backgroundColor: '#FFF8DF',
        borderWidth: 1,
        borderColor: '#FFE8A3',
        borderRadius: 16,
        paddingVertical: 18,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: SPACING.md,
    },

    arrivedShieldOuter: {
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },

    arrivedShieldInner: {
        position: 'absolute',
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#151629',
        alignItems: 'center',
        justifyContent: 'center',
    },

    arrivedPinDots: {
        flexDirection: 'row',
        gap: 8,
    },

    arrivedPinDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#151629',
        opacity: 0.2,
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
        backgroundColor: '#FFFFFF',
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
        minHeight: 46,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        backgroundColor: '#FFC619',
    },

    callButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },

    cancelButton: {
        flex: 1,
        minHeight: 46,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E4EC',
    },

    cancelButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.error,
    },
});
