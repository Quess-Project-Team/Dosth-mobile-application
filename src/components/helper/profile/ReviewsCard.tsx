import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

    if (!reply) return;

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
      <SectionHeader
        title="Reviews"
        subtitle="Feedback from your customers"
      />

      {/* Rating Summary */}
      <View style={styles.ratingSummary}>
        <View style={styles.ratingScoreContainer}>
          <Text style={styles.ratingNumber}>4.8</Text>
          <Text style={styles.ratingOutOf}>/ 5.0</Text>
        </View>

        <View style={styles.ratingDetails}>
          <RatingStars rating={4.8} size={18} />

          <View style={styles.ratingMetaRow}>
            <Ionicons
              name="people-outline"
              size={14}
              color={COLORS.textSecondary}
            />
            <Text style={styles.ratingCaption}>
              Based on 126 jobs
            </Text>
          </View>
        </View>
      </View>

      {/* Trust Summary */}
      <View style={styles.trustStrip}>
        <Ionicons
          name="star"
          size={15}
          color={COLORS.warning}
        />
        <Text style={styles.trustText}>
          Customer feedback helps build your reputation
        </Text>
      </View>

      <View style={styles.divider} />

      {/* Reviews */}
      {reviews.map((review) => (
        <View key={review.id} style={styles.review}>
          {/* Customer Header */}
          <View style={styles.reviewHeader}>
            <View style={styles.customerInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {review.customer.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.customerDetails}>
                <Text style={styles.customerName}>
                  {review.customer}
                </Text>

                <RatingStars rating={review.rating} size={14} />
              </View>
            </View>

            <View style={styles.reviewTag}>
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={COLORS.success}
              />
              <Text style={styles.reviewTagText}>
                Customer
              </Text>
            </View>
          </View>

          {/* Review Content */}
          <View style={styles.commentContainer}>
            <Text style={styles.comment}>
              {review.comment}
            </Text>
          </View>

          {/* Existing Reply */}
          {review.reply ? (
            <View style={styles.replyContainer}>
              <View style={styles.replyHeader}>
                <View style={styles.replyIcon}>
                  <Ionicons
                    name="return-down-forward"
                    size={14}
                    color={COLORS.primary}
                  />
                </View>

                <Text style={styles.replyLabel}>
                  Your response
                </Text>
              </View>

              <Text style={styles.replyText}>
                {review.reply}
              </Text>
            </View>
          ) : activeReplyId === review.id ? (
            /* Reply Editor */
            <View style={styles.replyEditor}>
              <View style={styles.replyEditorHeader}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={16}
                  color={COLORS.primary}
                />
                <Text style={styles.replyEditorTitle}>
                  Reply to {review.customer}
                </Text>
              </View>

              <AppTextInput
                value={draftReply}
                onChangeText={setDraftReply}
                placeholder="Write a thoughtful response..."
                multiline
                maxLength={300}
                style={styles.replyInput}
              />

              <Text style={styles.characterCount}>
                {draftReply.length}/300
              </Text>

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
                  <Ionicons
                    name="send"
                    size={13}
                    color={COLORS.surface}
                  />
                  <Text style={styles.sendText}>
                    Send reply
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            /* Reply Action */
            <Pressable
              onPress={() => handleReply(review.id)}
              style={styles.replyButton}
            >
              <Ionicons
                name="chatbubble-outline"
                size={15}
                color={COLORS.primary}
              />
              <Text style={styles.replyButtonText}>
                Reply to review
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
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.lg,
  },

  ratingScoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },

  ratingNumber: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  ratingOutOf: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
    marginLeft: 2,
  },

  ratingDetails: {
    flex: 1,
    gap: SPACING.xs,
  },

  ratingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  ratingCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },

  trustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },

  trustText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.lg,
  },

  review: {
    gap: SPACING.md,
  },

  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  customerDetails: {
    gap: 4,
  },

  customerName: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  reviewTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 20,
  },

  reviewTagText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.success,
  },

  commentContainer: {
    paddingLeft: SPACING.xs,
  },

  comment: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },

  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },

  replyButtonText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  replyEditor: {
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },

  replyEditorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  replyEditorTitle: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  replyInput: {
    minHeight: 90,
    textAlignVertical: 'top',
    paddingTop: SPACING.md,
  },

  characterCount: {
    alignSelf: 'flex-end',
    fontSize: 10,
    color: COLORS.textTertiary,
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
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },

  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },

  disabledButton: {
    opacity: 0.45,
  },

  sendText: {
    color: COLORS.surface,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  replyContainer: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },

  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  replyIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  replyLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  replyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    lineHeight: 21,
  },
});