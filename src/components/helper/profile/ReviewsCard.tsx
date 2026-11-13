import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AppCard from '../../common/AppCard';
import AppTextInput from '../../common/AppTextInput';
import RatingStars from '../../common/RatingStars';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface Review {
  id: number;
  customer: string;
  rating: number;
  comment: string;
  reply?: string;
}

const INITIAL_REVIEWS: Review[] = [
  {
    id: 1,
    customer: 'Divya',
    rating: 4,
    comment:
      'Good work on the bathroom. Arrived about ten minutes late.',
  },
];

export default function ReviewsCard() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [activeReplyId, setActiveReplyId] = useState<number | null>(null);
  const [draftReply, setDraftReply] = useState('');

  const handleReply = (reviewId: number) => {
    setActiveReplyId(reviewId);
    setDraftReply('');
  };

  const handleCancel = () => {
    setActiveReplyId(null);
    setDraftReply('');
  };

  const handleSubmitReply = (reviewId: number) => {
    const reply = draftReply.trim();

    if (!reply) {
      return;
    }

    setReviews((previous) =>
      previous.map((review) =>
        review.id === reviewId
          ? { ...review, reply }
          : review,
      ),
    );

    setActiveReplyId(null);
    setDraftReply('');
  };

  return (
    <AppCard>
      <SectionHeader title="Reviews" />

      <View style={styles.ratingSummary}>
        <Text style={styles.ratingNumber}>4.8</Text>

        <View>
          <RatingStars rating={4.8} size={20} />
          <Text style={styles.ratingCaption}>From 126 jobs</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {reviews.map((review) => (
        <View key={review.id} style={styles.review}>
          <View style={styles.reviewHeader}>
            <Text style={styles.customerName}>
              {review.customer}
            </Text>

            <RatingStars rating={review.rating} size={16} />
          </View>

          <Text style={styles.comment}>
            {review.comment}
          </Text>

          {review.reply ? (
            <View style={styles.replyContainer}>
              <Text style={styles.replyLabel}>Your reply</Text>
              <Text style={styles.replyText}>{review.reply}</Text>
            </View>
          ) : activeReplyId === review.id ? (
            <View style={styles.replyEditor}>
              <AppTextInput
                value={draftReply}
                onChangeText={setDraftReply}
                placeholder="Write your reply..."
                multiline
                maxLength={300}
                style={styles.replyInput}
              />

              <View style={styles.actions}>
                <Pressable
                  onPress={handleCancel}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={() => handleSubmitReply(review.id)}
                  disabled={!draftReply.trim()}
                  style={[
                    styles.sendButton,
                    !draftReply.trim() && styles.disabledButton,
                  ]}
                >
                  <Text style={styles.sendText}>Send reply</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={() => handleReply(review.id)}
              style={styles.replyButton}
            >
              <Text style={styles.replyButtonText}>
                Reply to this review
              </Text>
            </Pressable>
          )}
        </View>
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  ratingSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },

  ratingNumber: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  ratingCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.lg,
  },

  review: {
    gap: SPACING.sm,
  },

  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  customerName: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  comment: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },

  replyButton: {
    alignSelf: 'flex-start',
    paddingVertical: SPACING.xs,
  },

  replyButtonText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  replyEditor: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },

  replyInput: {
    height: 90,
    textAlignVertical: 'top',
    paddingTop: SPACING.md,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  sendButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },

  disabledButton: {
    opacity: 0.5,
  },

  sendText: {
    color: COLORS.surface,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  replyContainer: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xs,
  },

  replyLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  replyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});