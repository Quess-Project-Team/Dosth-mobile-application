import { StyleSheet } from 'react-native';

import {
    COLORS,
    FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 28,
        alignItems: 'center',
    },

    heroContainer: {
        width: '100%',
        aspectRatio: 16 / 7,
        borderRadius: 16,
        backgroundColor: '#FFF8DF',
        borderWidth: 1,
        borderColor: '#FFE8A3',
        overflow: 'hidden',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },

    heroAccentTopRight: {
        position: 'absolute',
        top: -18,
        right: -18,
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FFF2C2',
    },

    heroAccentBottomLeft: {
        position: 'absolute',
        bottom: -22,
        left: -14,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFF2C2',
    },

    heroIllustrationGroup: {
        position: 'relative',
        width: 120,
        height: 78,
        alignItems: 'center',
        justifyContent: 'center',
    },

    heroStarGlow: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: '#FFF2C2',
        alignItems: 'center',
        justifyContent: 'center',
    },

    heroSpeechBubble: {
        position: 'absolute',
        top: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#151629',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 5,
    },

    heroSpeechTail: {
        position: 'absolute',
        bottom: -4,
        left: 10,
        width: 8,
        height: 8,
        backgroundColor: '#151629',
        transform: [{ rotate: '45deg' }],
    },

    heroCheckBadge: {
        position: 'absolute',
        bottom: 4,
        left: 10,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFC619',
        borderWidth: 2,
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    paymentBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        backgroundColor: '#FFF2C2',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 22,
    },

    paymentBadgeText: {
        color: '#151629',
        fontSize: 11,
        fontWeight: FONT_WEIGHT.semibold,
        textAlign: 'center',
    },

    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFF8DF',
        borderWidth: 3,
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -32,
        marginBottom: 13,
    },

    avatarText: {
        color: '#151629',
        fontSize: 18,
        fontWeight: FONT_WEIGHT.bold,
    },

    heading: {
        fontSize: 22,
        lineHeight: 27,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#151629',
        textAlign: 'center',
        marginBottom: 17,
    },

    starsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 15,
    },

    starButton: {
        width: 42,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },

    star: {
        fontSize: 41,
        lineHeight: 45,
    },

    activeStar: {
        color: '#E5A900',
    },

    inactiveStar: {
        color: '#CBD5E1',
    },

    feedbackHeading: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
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
        borderColor: '#E2E4EC',
        backgroundColor: COLORS.surface,
        minHeight: 34,
        justifyContent: 'center',
    },

    selectedChip: {
        backgroundColor: '#FFF2C2',
        borderColor: '#FFC619',
    },

    feedbackChipText: {
        fontSize: 12,
        color: '#151629',
        textAlign: 'center',
    },

    selectedChipText: {
        fontWeight: FONT_WEIGHT.semibold,
        color: '#151629',
    },

    commentLabel: {
        width: '100%',
        color: '#151629',
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        marginBottom: 7,
    },

    commentInput: {
        width: '100%',
        minHeight: 84,
        borderRadius: 12,
        backgroundColor: '#F1F2F6',
        paddingHorizontal: 13,
        paddingVertical: 12,
        fontSize: 13,
        color: COLORS.text,
    },

    footer: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingTop: 9,
        paddingBottom: 10,
        backgroundColor: '#FFFFFF',
    },

    submitButton: {
        height: 50,
        borderRadius: 12,
        backgroundColor: '#FFC619',
        alignItems: 'center',
        justifyContent: 'center',
    },

    submitButtonText: {
        color: '#151629',
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
    },

    skipButton: {
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    skipText: {
        color: '#151629',
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
    },
});
