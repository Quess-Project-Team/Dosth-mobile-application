import BackButton from '../../components/common/BackButton';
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
import Ionicons from '@expo/vector-icons/Ionicons';

import { customerBookingService } from '../../services/customerBookingService';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { styles } from '../../styles/customer/customerRating.styles';

type RatingParams = {
  bookingId?: string;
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
  const { bookingId: rawId, amount, helperName } =
    useLocalSearchParams<RatingParams>();

  const bookingId = rawId ? Number(rawId) : NaN;
  const helper = helperName || 'Helper';
  const initials = helper
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'H';

  const [rating, setRating] = useState(5);
  const [selectedFeedback, setSelectedFeedback] = useState<string[]>(['On time']);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleFeedback = (feedback: string) => {
    setSelectedFeedback((previous) =>
      previous.includes(feedback)
        ? previous.filter((item) => item !== feedback)
        : [...previous, feedback]
    );
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (rating < 1 || rating > 5) {
      platformAlert.warning(
        'Select a rating',
        'Please choose a star rating between 1 and 5 before submitting.'
      );
      return;
    }

    if (!Number.isFinite(bookingId) || bookingId <= 0) {
      platformAlert.warning('Invalid Booking', 'No booking ID found to submit rating.');
      return;
    }

    const combinedComment = [
      selectedFeedback.length > 0 ? selectedFeedback.join(', ') : '',
      comment.trim(),
    ]
      .filter(Boolean)
      .join(' — ');

    setIsSubmitting(true);
    try {
      await customerBookingService.createRating(bookingId, {
        score: rating,
        ...(combinedComment ? { comment: combinedComment.slice(0, 2000) } : {}),
      });

      platformAlert.success('Thank you!', 'Your rating has been submitted.');
      releaseNavigationFocus();
      router.replace('/customer/(tabs)/activity');
    } catch (error) {
      platformAlert.error('Unable to Submit Rating', parseApiError(error).userMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    releaseNavigationFocus();
    router.replace('/customer/(tabs)/activity');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <BackButton fallback="/customer/(tabs)/activity" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroContainer}>
          <View style={styles.heroAccentTopRight} />
          <View style={styles.heroAccentBottomLeft} />

          <View style={styles.heroIllustrationGroup} accessible={false}>
            <View style={styles.heroStarGlow}>
              <Ionicons name="star" size={56} color="#FFC619" />
            </View>

            <View style={styles.heroSpeechBubble}>
              <Ionicons name="star" size={11} color="#FFC619" />
              <Ionicons name="star" size={11} color="#FFC619" />
              <Ionicons name="star" size={11} color="#FFC619" />
              <View style={styles.heroSpeechTail} />
            </View>

            <View style={styles.heroCheckBadge}>
              <Ionicons name="checkmark" size={14} color="#151629" />
            </View>
          </View>

          {amount ? (
            <View style={styles.paymentBadge}>
              <Text style={styles.paymentBadgeText}>Bill total · ₹{amount}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <Text style={styles.heading}>
          How was your job{'\n'}with {helper}?
        </Text>

        <View style={styles.starsRow} accessibilityRole="radiogroup">
          {[1, 2, 3, 4, 5].map((star) => {
            const isSelected = star <= rating;
            return (
              <Pressable
                key={star}
                style={styles.starButton}
                onPress={() => setRating(star)}
                accessibilityRole="radio"
                accessibilityState={{ checked: star === rating }}
                accessibilityLabel={`${star} out of 5 stars`}
              >
                <Text
                  style={[
                    styles.star,
                    isSelected ? styles.activeStar : styles.inactiveStar,
                  ]}
                >
                  {isSelected ? '★' : '☆'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.feedbackHeading}>What went well?</Text>

        <View style={styles.feedbackContainer}>
          {FEEDBACK_OPTIONS.map((option) => {
            const selected = selectedFeedback.includes(option);
            return (
              <Pressable
                key={option}
                onPress={() => toggleFeedback(option)}
                style={[
                  styles.feedbackChip,
                  selected && styles.selectedChip,
                ]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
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

        <Text style={styles.commentLabel}>Add a comment (optional)</Text>

        <TextInput
          style={styles.commentInput}
          placeholder="Tell others about your experience"
          placeholderTextColor="#5F667A"
          value={comment}
          onChangeText={setComment}
          multiline
          maxLength={500}
          textAlignVertical="top"
          accessibilityLabel="Optional rating comment"
        />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.submitButton}
          onPress={() => void handleSubmit()}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : 'Submit rating'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.skipButton}
          onPress={handleSkip}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
