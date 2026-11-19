
import React, { useState } from 'react';
import {
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { styles } from '../../styles/customer/customerRating.styles';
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