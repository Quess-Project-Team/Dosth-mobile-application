import { StyleSheet } from 'react-native';

import {
  COLORS,
  FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    scrollView: {
        flex: 1,
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingTop: 26,
        paddingBottom: 28,
        alignItems: 'center',
    },

    paymentBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 22,
        marginBottom: 16,
    },

    paymentBadgeText: {
        color: '#166534',
        fontSize: 11,
        fontWeight: FONT_WEIGHT.semibold,
        textAlign: 'center',
    },

    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#D1E6E2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 13,
    },

    avatarText: {
        color: COLORS.primary,
        fontSize: 18,
        fontWeight: FONT_WEIGHT.bold,
    },

    heading: {
        fontSize: 22,
        lineHeight: 27,
        fontWeight: FONT_WEIGHT.extrabold,
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 17,
    },

    starsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        marginBottom: 15,
    },

    starButton: {
        width: 39,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
    },

    star: {
        fontSize: 41,
        lineHeight: 45,
    },

    activeStar: {
        color: '#F5A623',
    },

    inactiveStar: {
        color: '#9299A1',
    },

    feedbackHeading: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
        marginBottom: 9,
    },

    feedbackContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
        marginBottom: 18,
    },

    feedbackChip: {
        paddingVertical: 8,
        paddingHorizontal: 13,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#C9D0CC',
        backgroundColor: COLORS.surface,
        minHeight: 34,
        justifyContent: 'center',
    },

    selectedChip: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    feedbackChipText: {
        fontSize: 12,
        color: COLORS.text,
        textAlign: 'center',
    },

    selectedChipText: {
        fontWeight: FONT_WEIGHT.semibold,
        color: '#FFFFFF',
    },

    commentLabel: {
        width: '100%',
        color: COLORS.textSecondary,
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        marginBottom: 7,
    },

    commentInput: {
        width: '100%',
        minHeight: 84,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: '#C9D0CC',
        backgroundColor: COLORS.surface,
        paddingHorizontal: 13,
        paddingVertical: 12,
        fontSize: 13,
        color: COLORS.text,
    },

    footer: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 18,
        paddingTop: 9,
        paddingBottom: 6,
        backgroundColor: COLORS.background,
    },

    submitButton: {
        height: 48,
        borderRadius: 11,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },

    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
    },

    skipButton: {
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    skipText: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
    },
});
