import { StyleSheet } from 'react-native';

import {
    COLORS,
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

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 18,
        paddingTop: 13,
        paddingBottom: 24,
        gap: 10,
    },

    // Navigation
    navigation: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 5,
    },

    backButton: {
        width: 27,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },

    pageHeading: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    // Profile header
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 5,
        paddingHorizontal: 2,
    },

    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#D2E6E3',
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
    },

    profileDetails: {
        flex: 1,
        minWidth: 0,
    },

    helperName: {
        fontSize: 19,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 3,
    },

    profileSubtitle: {
        fontSize: 11,
        lineHeight: 16,
        color: '#64748B',
        marginBottom: 7,
    },

    verificationRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 7,
    },

    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 15,
    },

    verifiedText: {
        color: '#166534',
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
    },

    addressVerified: {
        backgroundColor: '#EEE8FA',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 15,
    },

    addressVerifiedText: {
        color: '#6D4DB3',
        fontSize: 10,
        fontWeight: FONT_WEIGHT.medium,
    },

    // Statistics
    statsCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        paddingVertical: 15,
        paddingHorizontal: 4,
    },

    statItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },

    statValue: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    statLabel: {
        fontSize: 11,
        color: '#6B6478',
        textAlign: 'center',
    },

    // Shared cards
    card: {
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        padding: 14,
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 7,
    },

    bodyText: {
        fontSize: 12,
        lineHeight: 18,
        color: '#374151',
    },

    emptyInformation: {
        fontSize: 12,
        lineHeight: 18,
        color: '#64748B',
    },

    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },

    chip: {
        backgroundColor: '#EEE8FA',
        borderRadius: 12,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },

    chipText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.medium,
        color: '#392276',
    },

    sectionDivider: {
        height: 1,
        backgroundColor: '#E5DDF3',
        marginVertical: 12,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 5,
    },

    secondaryText: {
        fontSize: 10,
        color: '#64748B',
    },

    // Work gallery
    workGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 9,
    },

    workItem: {
        width: '48%',
        flexGrow: 1,
    },

    workImage: {
        height: 115,
        borderRadius: 10,
        justifyContent: 'flex-end',
        padding: 7,
    },

    workLabel: {
        alignSelf: 'flex-start',
        backgroundColor: '#EEE8FA',
        borderRadius: 5,
        paddingHorizontal: 6,
        paddingVertical: 3,
    },

    workLabelText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },

    workDescription: {
        fontSize: 10,
        lineHeight: 14,
        color: '#64748B',
        marginTop: 5,
    },

    emptyGallery: {
        minHeight: 260,
        backgroundColor: '#EEE8FA',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 8,
    },

    emptyGalleryTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
        textAlign: 'center',
    },

    emptyGalleryDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
        textAlign: 'center',
    },

    photoDisclaimer: {
        fontSize: 10,
        lineHeight: 15,
        color: '#64748B',
        marginTop: 10,
    },

    // Reviews
    reviewItem: {
        marginBottom: 11,
    },

    reviewHeading: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
        marginBottom: 3,
    },

    reviewBody: {
        fontSize: 12,
        lineHeight: 18,
        color: '#374151',
    },

    reviewReply: {
        fontSize: 11,
        lineHeight: 16,
        color: '#64748B',
        marginTop: 5,
    },

    replyAuthor: {
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    seeReviewsButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },

    seeReviewsText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#6D4DB3',
    },

    emptyReviews: {
        minHeight: 105,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingHorizontal: 16,
    },

    emptyReviewTitle: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
        textAlign: 'center',
    },

    emptyReviewDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
        textAlign: 'center',
    },

    // Rate card
    rateCard: {
        backgroundColor: '#EEE8FA',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        padding: 14,
    },

    rateTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 5,
    },

    rateDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
    },
});
