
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
        color: '#2E1065',
        marginBottom: SPACING.sm,
    },
    promoScrollContent: {
        gap: 12,
        paddingRight: SPACING.sm,
    },
    promoCard: {
        width: 248,
        backgroundColor: '#F5F3FF',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#DDD6FE',
        justifyContent: 'space-between',
        gap: 10,
    },
    promoBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#EDE9FE',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
    },
    promoBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#5B21B6',
    },
    promoTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1F1635',
    },
    promoDesc: {
        fontSize: 12,
        color: '#4B5563',
        lineHeight: 17,
    },
    promoCtaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    promoCtaText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#5B21B6',
    },
    spotlightCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E8E0F5',
        gap: 14,
    },
    spotlightContent: {
        flex: 1,
        gap: 4,
    },
    spotlightTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1F1635',
    },
    spotlightDesc: {
        fontSize: 13,
        color: '#4B5563',
        lineHeight: 18,
    },
    spotlightCta: {
        alignSelf: 'flex-start',
        marginTop: 6,
        backgroundColor: '#5B21B6',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
    },
    spotlightCtaText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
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
