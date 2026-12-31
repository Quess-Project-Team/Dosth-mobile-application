import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import JobProgress from './JobProgress';
import AppCard from '../HelperCard';
import AppBadge from '../../common/AppBadge';
import AppButton from '../HelperButton';
import RatingStars from '../../common/RatingStars';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';

interface JobCompletionCardProps {
  customerName?: string;
  serviceName?: string;
  address?: string;
  timeWorked?: string;
  paidMinutes?: number;
  earning?: number;
  paymentStatus?: 'Pending' | 'Paid';
  onDone: () => void;
  onRatingSubmit?: (rating: number) => void;
}

const JobCompletionCard: React.FC<JobCompletionCardProps> = ({
  customerName,
  serviceName,
  address,
  timeWorked,
  paidMinutes,
  earning,
  paymentStatus = 'Pending',
  onDone,
  onRatingSubmit,
}) => {
  const [rating, setRating] = useState(4);

  const handleRatingChange = (value: number) => {
    setRating(value);
    onRatingSubmit?.(value);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <JobProgress step={5} label="Payment" />

        {/* Success Header */}
        <View style={styles.header}>
          <View style={styles.successIconOuter}>
            <View style={styles.successIcon}>
              <Ionicons
                name="checkmark"
                size={30}
                color={COLORS.onAccent}
              />
            </View>
          </View>

          <View style={styles.completionBadge}>
            <View style={styles.badgeDot} />
            <Text style={styles.completionBadgeText}>JOB COMPLETED</Text>
          </View>

          <Text style={styles.title}>Well done!</Text>

          <Text style={styles.subtitle}>
            You've successfully completed the job.
          </Text>

          <View style={styles.jobInfo}>
            <Text style={styles.serviceName}>{serviceName || 'Service'}</Text>
            {customerName ? (
              <>
                <View style={styles.infoDot} />
                <Text style={styles.customerName}>{customerName}</Text>
              </>
            ) : null}
          </View>

          {address ? (
            <View style={styles.addressContainer}>
              <Ionicons
                name="location-outline"
                size={15}
                color={COLORS.textSecondary}
              />
              <Text style={styles.address} numberOfLines={2}>
                {address}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Earnings Summary */}
        <AppCard padding={SPACING.md} style={styles.earningCard}>
          <View style={styles.earningHeader}>
            <Text style={styles.earningLabel}>Your earnings</Text>
            <View style={styles.earningIcon}>
              <Ionicons
                name="wallet-outline"
                size={18}
                color={COLORS.primary}
              />
            </View>
          </View>

          <Text style={styles.earningAmount}>
            {earning != null ? `₹${earning.toLocaleString('en-IN')}` : 'Pending bill'}
          </Text>

          <View style={styles.earningDivider} />

          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.summaryLabel}>Time worked</Text>
              <Text style={styles.summaryValue}>{timeWorked || '—'}</Text>
            </View>

            <View style={styles.summarySeparator} />

            <View style={styles.summaryItem}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  name="hourglass-outline"
                  size={16}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.summaryLabel}>Paid duration</Text>
              <Text style={styles.summaryValue}>
                {paidMinutes != null ? `${paidMinutes} min` : '—'}
              </Text>
            </View>
          </View>
        </AppCard>

        {/* Payment Status */}
        <AppCard padding={SPACING.md} style={styles.card}>
          <View style={styles.paymentRow}>
            <View style={styles.paymentIcon}>
              <Ionicons
                name="card-outline"
                size={20}
                color={paymentStatus === 'Paid' ? COLORS.success : COLORS.warning}
              />
            </View>

            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Payment status</Text>
              <Text style={styles.paymentDescription}>
                {paymentStatus === 'Paid'
                  ? 'Payment received successfully.'
                  : 'Earnings will reflect once payment is received.'}
              </Text>
            </View>

            <AppBadge
              label={paymentStatus}
              variant={paymentStatus === 'Paid' ? 'success' : 'warning'}
            />
          </View>
        </AppCard>

        {/* Customer Rating */}
        <AppCard padding={SPACING.md} style={styles.ratingCard}>
          <View style={styles.ratingIcon}>
            <Ionicons
              name="heart-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.ratingTitle}>How was your experience?</Text>

          <Text style={styles.ratingSubtitle}>
            {customerName
              ? `Rate your experience with ${customerName}`
              : 'Rate your experience with the customer'}
          </Text>

          <View style={styles.starsContainer}>
            <RatingStars
              emptyColor={COLORS.border}
              rating={rating}
              onRatingChange={handleRatingChange}
              size={36}
              showValue={false}
              maxRating={5}
            />
          </View>

          <Text style={styles.ratingFooter}>
            Your feedback helps build a trusted community.
          </Text>
        </AppCard>
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.footer}>
        <AppButton
          title="Done, back to home"
          onPress={onDone}
          variant="primary"
          size="large"
          fullWidth
        />
      </View>
    </View>
  );
};

export default JobCompletionCard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingTop: SPACING.sm,
  },

  successIconOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  successIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  completionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.sm,
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
    marginRight: SPACING.xs,
  },

  completionBadgeText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 0.7,
  },

  title: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  jobInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
  },

  serviceName: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  infoDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textTertiary,
    marginHorizontal: SPACING.sm,
  },

  customerName: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },

  address: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginLeft: SPACING.xs,
    flexShrink: 1,
  },

  earningCard: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.accent,
    ...SHADOWS.small,
    borderColor: COLORS.accent,
  },

  earningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  earningLabel: {
    color: COLORS.onAccent,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  earningIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  earningAmount: {
    color: COLORS.primaryDark,
    fontSize: 34,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.sm,
  },

  earningDivider: {
    height: 1,
    backgroundColor: 'rgba(23,21,43,0.15)',
    marginVertical: SPACING.md,
  },

  summaryGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  summaryItem: {
    flex: 1,
  },

  summaryIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },

  summaryLabel: {
    color: COLORS.onAccent,
    fontSize: FONT_SIZE.xs,
  },

  summaryValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    marginTop: 3,
  },

  summarySeparator: {
    width: 1,
    height: 45,
    backgroundColor: 'rgba(23,21,43,0.15)',
    marginHorizontal: SPACING.md,
  },

  card: {
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },

  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  paymentInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },

  paymentTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  paymentDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
    lineHeight: 17,
  },

  ratingCard: {
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },

  ratingIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },

  ratingTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  ratingSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  starsContainer: {
    marginVertical: SPACING.md,
  },

  ratingFooter: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
  },

  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background,
  },
});