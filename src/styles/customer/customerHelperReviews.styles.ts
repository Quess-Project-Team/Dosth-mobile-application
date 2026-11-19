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

    container: {
        flex: 1,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },

    content: {
        paddingHorizontal: 18,
        paddingTop: 13,
        paddingBottom: 20,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 13,
    },

    backButton: {
        width: 27,
        height: 29,
        alignItems: 'center',
        justifyContent: 'center',
    },

    pageTitle: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    // Overall rating
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        paddingHorizontal: 13,
        paddingVertical: 13,
        marginBottom: 11,
    },

    ratingOverview: {
        width: 94,
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingLeft: 4,
    },

    ratingValue: {
        fontSize: 34,
        lineHeight: 39,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
    },

    totalReviews: {
        fontSize: 11,
        lineHeight: 15,
        color: '#64748B',
    },

    distribution: {
        flex: 1,
        gap: 6,
    },

    distributionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    distributionStar: {
        width: 12,
        fontSize: 11,
        color: '#64748B',
        textAlign: 'center',
    },

    barTrack: {
        flex: 1,
        height: 6,
        borderRadius: 10,
        backgroundColor: '#EEE8FA',
        overflow: 'hidden',
    },

    barFill: {
        height: '100%',
        borderRadius: 10,
        backgroundColor: '#6D4DB3',
    },

    distributionCount: {
        width: 26,
        textAlign: 'right',
        fontSize: 11,
        color: '#64748B',
    },

    // Filters
    filterRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 6,
        marginBottom: 11,
    },


    filterButton: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBBBEA',
    },

    selectedFilterButton: {
        backgroundColor: '#392276',
        borderColor: '#392276',
    },

    filterText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.medium,
        color: '#392276',
    },

    selectedFilterText: {
        color: '#FFFFFF',
        fontWeight: FONT_WEIGHT.semibold,
    },


    // Review cards
    reviewList: {
        gap: 10,
    },

    reviewCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        paddingHorizontal: 14,
        paddingVertical: 13,
    },

    reviewHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginBottom: 5,
    },

    reviewerName: {
        flexShrink: 1,
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    reviewDate: {
        fontSize: 10,
        color: '#64748B',
    },

    reviewMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },

    reviewStars: {
        fontSize: 12,
        lineHeight: 16,
        color: '#E5A000',
        letterSpacing: 1,
    },

    serviceText: {
        fontSize: 11,
        color: '#64748B',
    },

    reviewComment: {
        fontSize: 12,
        lineHeight: 18,
        color: '#374151',
        marginBottom: 8,
    },

    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },

    tag: {
        backgroundColor: '#EEE8FA',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 13,
    },

    tagText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHT.medium,
        color: '#392276',
    },

    replyBox: {
        marginTop: 10,
        backgroundColor: '#F3EEFA',
        borderRadius: 9,
        paddingHorizontal: 10,
        paddingVertical: 9,
    },

    replyTitle: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 3,
    },

    replyText: {
        fontSize: 11,
        lineHeight: 16,
        color: '#64748B',
    },

    emptyCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E5E2',
        borderRadius: 15,
        padding: 20,
        alignItems: 'center',
    },

    emptyText: {
        fontSize: 12,
        color: '#64748B',
        textAlign: 'center',
    },

    // Review policy
    reviewPolicy: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 13,
        paddingHorizontal: 6,
    },

    // Fixed bottom action
    footer: {
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 12,
        backgroundColor: '#F8F6FC',
    },

    bookButton: {
        minHeight: 46,
        borderRadius: 11,
        backgroundColor: '#392276',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
    },

    bookButtonText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#FFFFFF',
    },
});
