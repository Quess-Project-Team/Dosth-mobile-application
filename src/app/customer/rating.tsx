
import React, { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import {
    COLORS,
    FONT_WEIGHT,
} from '../../constants/theme';
import { platformAlert } from '../../utils/platformAlert';

type RatingParams = {
    amount?: string;
    helperName?: string;
};

const FEEDBACK_OPTIONS = [
    'On time',
    'Polite',
    'Good quality work',
    'Clean finish',
    'Fair time',
] as const;

export default function RatingScreen() {
    const { amount, helperName } =
        useLocalSearchParams<RatingParams>();

    const helper = helperName || 'Ravi';
    const paymentAmount =
        amount && /^\d+$/.test(amount) ? amount : '450';

    const [rating, setRating] = useState(4);
    const [selectedFeedback, setSelectedFeedback] =
        useState<string[]>(['On time', 'Polite']);
    const [comment, setComment] = useState('');

    const toggleFeedback = (feedback: string) => {
        setSelectedFeedback((previous) =>
            previous.includes(feedback)
                ? previous.filter((item) => item !== feedback)
                : [...previous, feedback]
        );
    };

    const handleSubmit = () => {
        if (rating === 0) {
            platformAlert.show(
                'Select a rating',
                'Please choose a star rating before submitting.'
            );
            return;
        }

        platformAlert.show(
            'Rating preview',
            `You selected ${rating} out of 5 stars for ${helper}. ` +
            'This is a frontend demonstration. ' +
            'Your feedback has not been saved to a server.'
        );

        router.replace('/customer/(tabs)/activity');
    };

    const handleSkip = () => {
        router.replace('/customer/(tabs)/activity');
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['top', 'bottom']}
        >
            <StatusBar style="dark" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Payment received badge */}
                <View style={styles.paymentBadge}>
                    <Text style={styles.paymentBadgeText}>
                        Payment received · ₹{paymentAmount}
                    </Text>
                </View>

                {/* Helper avatar */}
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>RK</Text>
                </View>

                {/* Heading */}
                <Text style={styles.heading}>
                    How was your job{'\n'}with {helper}?
                </Text>

                {/* Star rating */}
                <View
                    style={styles.starsRow}
                    accessibilityRole="radiogroup"
                >
                    {[1, 2, 3, 4, 5].map((star) => {
                        const isSelected = star <= rating;

                        return (
                            <Pressable
                                key={star}
                                style={styles.starButton}
                                onPress={() => setRating(star)}
                                accessibilityRole="radio"
                                accessibilityState={{
                                    checked: star === rating,
                                }}
                                accessibilityLabel={`${star} out of 5 stars`}
                            >
                                <Text
                                    style={[
                                        styles.star,
                                        isSelected
                                            ? styles.activeStar
                                            : styles.inactiveStar,
                                    ]}
                                >
                                    {isSelected ? '★' : '☆'}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                {/* Feedback options */}
                <Text style={styles.feedbackHeading}>
                    What went well?
                </Text>

                <View style={styles.feedbackContainer}>
                    {FEEDBACK_OPTIONS.map((option) => {
                        const selected =
                            selectedFeedback.includes(option);

                        return (
                            <Pressable
                                key={option}
                                onPress={() => toggleFeedback(option)}
                                style={[
                                    styles.feedbackChip,
                                    selected && styles.selectedChip,
                                ]}
                                accessibilityRole="checkbox"
                                accessibilityState={{
                                    checked: selected,
                                }}
                            >
                                <Text
                                    style={[
                                        styles.feedbackChipText,
                                        selected && styles.selectedChipText,
                                    ]}
                                >
                                    {option}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                {/* Optional comment */}
                <Text style={styles.commentLabel}>
                    Add a comment (optional)
                </Text>

                <TextInput
                    style={styles.commentInput}
                    placeholder="Tell others about your experience"
                    placeholderTextColor="#8B9095"
                    value={comment}
                    onChangeText={setComment}
                    multiline
                    maxLength={500}
                    textAlignVertical="top"
                    accessibilityLabel="Optional rating comment"
                />
            </ScrollView>

            {/* Fixed bottom actions */}
            <View style={styles.footer}>
                <Pressable
                    style={styles.submitButton}
                    onPress={handleSubmit}
                    accessibilityRole="button"
                >
                    <Text style={styles.submitButtonText}>
                        Submit rating
                    </Text>
                </Pressable>

                <Pressable
                    style={styles.skipButton}
                    onPress={handleSkip}
                    accessibilityRole="button"
                >
                    <Text style={styles.skipText}>
                        Skip for now
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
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
