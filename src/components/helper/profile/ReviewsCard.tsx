import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../HelperCard';
import AppTextInput from '../HelperTextInput';
import RatingStars from '../../common/RatingStars';
import SectionHeader from '../../common/SectionHeader';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

import type { HelperSelfReview } from '../../../types/helper';

interface Review {
  id: number;
  customer: string;
  rating: number;
  comment: string;
  reply?: string;
}

interface ReviewsCardProps {
  ratingAverage?: number | null;
  ratingCount?: number;
  backendReviews?: HelperSelfReview[];
  onSubmitReply?: (reviewId: number, reply: string) => void;
}

export default function ReviewsCard({
  ratingAverage,
  ratingCount = 0,
  backendReviews,
  onSubmitReply,
}: ReviewsCardProps) {
  const mappedReviews: Review[] = (backendReviews || []).map((r) => ({
    id: r.id,
    customer: `Booking #${r.booking_id}`,
    rating: r.score,
    comment: r.comment || 'No written comment.',
  }));

  const [reviews, setReviews] = useState(mappedReviews);
  const [activeReplyId, setActiveReplyId] = useState<number | null>(null);
  const [draftReply, setDraftReply] = useState('');

  const displayAverage = Number(ratingAverage ?? 0);
  const displayList = backendReviews ? mappedReviews : reviews;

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

    if (onSubmitReply) {
      onSubmitReply(reviewId, reply);
    } else {
      setReviews((previous) =>
        previous.map((review) =>
          review.id === reviewId
            ? { ...review, reply }
            : review,
        ),
      );
    }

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
          <Text style={styles.ratingNumber}>{displayAverage.toFixed(1)}</Text>
          <Text style={styles.ratingOutOf}>/ 5.0</Text>
        </View>

        <View style={styles.ratingDetails}>
          <RatingStars emptyColor={COLORS.border} rating={displayAverage} size={18} />

          <View style={styles.ratingMetaRow}>
            <Ionicons
              name="people-outline"
              size={14}
              color={COLORS.textSecondary}
            />
            <Text style={styles.ratingCaption}>
              Based on {ratingCount} reviews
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
      {displayList.length === 0 ? (
        <Text style={styles.comment}>No customer reviews recorded yet.</Text>
      ) : displayList.map((review) => (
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

                <RatingStars emptyColor={COLORS.border} rating={review.rating} size={14} />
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
                    color={COLORS.onAccent}
                  />
                  <Text style={styles.sendText}>
                    Send reply
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : !onSubmitReply && backendReviews ? null : (
            /* Reply Action (shown only when a persisted reply handler is wired) */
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
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },

  disabledButton: {
    opacity: 0.45,
  },

  sendText: {
    color: COLORS.onAccent,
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