
import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#392276',
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#392276',
    },

    scrollContent: {
        flexGrow: 1,
        backgroundColor: '#392276',
    },

    stickySearchContainer: {
        backgroundColor: '#392276',
        paddingHorizontal: SPACING.md,
        paddingTop: 16,
        paddingBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        borderWidth: 0,
        borderTopWidth: 0,
        borderBottomWidth: 0,
        borderColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
    },

    stickySearchContainerActive: {
        backgroundColor: 'transparent',
    },

    stickySearchBlur: {
        ...StyleSheet.absoluteFill,
    },

    stickySearchTint: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },

    mainContent: {
        flexGrow: 1,
        paddingHorizontal: SPACING.md,
        paddingTop: 24,
        paddingBottom: 52 + SPACING.lg,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: 0,
    },

    pageTitle: {
        fontSize: 26,
        fontWeight: '800',
        lineHeight: 34,
        color: '#392276',
        marginBottom: 20,
    },

    servicesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 16,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#392276',
    },
    hourlyRateLabel: {
        fontSize: 12,
        color: '#6B6478',
    },

    servicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        columnGap: '2.5%',
        rowGap: 12,
        marginBottom: SPACING.md,
    },
    sectionBlock: {
        marginTop: SPACING.md,
        marginBottom: SPACING.sm,
    },
    sectionHeaderTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#32145F',
        marginBottom: SPACING.sm,
    },
    promoScrollContent: {
        gap: 14,
        paddingRight: SPACING.md,
    },
    promoCard: {
        width: 264,
        height: 172,
        backgroundColor: '#32145F',
        borderRadius: 18,
        overflow: 'hidden',
        position: 'relative',
        justifyContent: 'flex-end',
        borderWidth: 1,
        borderColor: '#B995ED',
    },
    promoCardPressed: {
        opacity: 0.9,
        transform: [{ scale: 0.985 }],
    },
    promoBgImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
    },
    promoOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(50, 20, 95, 0.52)',
    },
    promoOverlayContent: {
        padding: 16,
        gap: 6,
    },
    promoBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(242, 234, 251, 0.92)',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
    },
    promoBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#32145F',
    },
    promoTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    promoDesc: {
        fontSize: 12,
        color: '#F2EAFB',
        lineHeight: 17,
    },
    promoCtaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 4,
        gap: 4,
    },
    promoCtaText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#32145F',
    },
    spotlightCard: {
        height: 196,
        backgroundColor: '#32145F',
        borderRadius: 18,
        overflow: 'hidden',
        position: 'relative',
        justifyContent: 'flex-end',
        borderWidth: 1,
        borderColor: '#B995ED',
    },
    spotlightCardPressed: {
        opacity: 0.9,
        transform: [{ scale: 0.99 }],
    },
    spotlightBgImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
    },
    spotlightOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(50, 20, 95, 0.50)',
    },
    spotlightContent: {
        padding: 16,
        gap: 6,
    },
    spotlightBrand: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(242, 234, 251, 0.92)',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
    },
    spotlightBrandText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#32145F',
    },
    spotlightTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    spotlightDesc: {
        fontSize: 13,
        color: '#F2EAFB',
        lineHeight: 18,
    },
    spotlightCta: {
        alignSelf: 'flex-start',
        marginTop: 4,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
    },
    spotlightCtaText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#32145F',
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.sm,
    },
    sectionViewAll: {
        fontSize: 13,
        fontWeight: '700',
        color: '#45247F',
    },
    noteworthyCard: {
        width: 176,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#B995ED',
        gap: 8,
    },
    noteworthyCardPressed: {
        opacity: 0.9,
        transform: [{ scale: 0.985 }],
    },
    noteworthyImageBox: {
        width: '100%',
        height: 88,
        borderRadius: 12,
        backgroundColor: '#F2EAFB',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    noteworthyImage: {
        width: 68,
        height: 68,
    },
    noteworthyTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#32145F',
    },
    noteworthyDesc: {
        fontSize: 12,
        color: '#45247F',
        lineHeight: 16,
    },
    finalBanner: {
        marginTop: SPACING.lg,
        marginBottom: SPACING.md,
        backgroundColor: '#3B0764',
        borderRadius: 20,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        overflow: 'hidden',
    },
    finalBannerTextCol: {
        flex: 1,
        gap: 6,
    },
    finalBannerBrand: {
        fontSize: 11,
        fontWeight: '700',
        color: '#DDD6FE',
        letterSpacing: 0.8,
        textTransform: 'uppercase',
    },
    finalBannerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#FFFFFF',
        lineHeight: 26,
    },
    finalBannerSubtitle: {
        fontSize: 13,
        color: '#E9D5FF',
        lineHeight: 18,
    },
    finalBannerCta: {
        alignSelf: 'flex-start',
        marginTop: 6,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
    },
    finalBannerCtaText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#3B0764',
    },
    finalBannerArt: {
        width: 96,
        height: 96,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.12)',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
