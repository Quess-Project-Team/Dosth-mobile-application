import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppCard from '../../common/AppCard';
import AppBadge from '../../common/AppBadge';
import AppButton from '../../common/AppButton';
import RatingStars from '../../common/RatingStars';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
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
  customerName = 'Asha',
  serviceName = 'Cleaning',
  address = '12 Sample Street',
  timeWorked = '1 h 20 min',
  paidMinutes = 90,
  earning = 360,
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
        {/* Completion Header */}
        <View style={styles.header}>
          <View style={styles.successIcon}>
            <Ionicons
              name="checkmark"
              size={32}
              color={COLORS.surface}
            />
          </View>

          <Text style={styles.title}>Job complete</Text>

          <Text style={styles.subtitle}>
            {serviceName} for {customerName} · {address}
          </Text>
        </View>

        {/* Earnings Summary */}
        <AppCard padding={SPACING.md} style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.label}>Time worked</Text>
            <Text style={styles.value}>{timeWorked}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Paid as</Text>
            <Text style={styles.value}>{paidMinutes} min</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.earningRow}>
            <Text style={styles.earningLabel}>Your earning</Text>
            <Text style={styles.earningAmount}>
              ₹{earning}
            </Text>
          </View>
        </AppCard>

        {/* Customer Payment Status */}
        <AppCard padding={SPACING.md} style={styles.card}>
          <View style={styles.paymentRow}>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>
                Customer payment
              </Text>

              <Text style={styles.paymentDescription}>
                You will see it in Earnings once paid.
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
          <Text style={styles.ratingTitle}>
            Rate {customerName}
          </Text>

          <RatingStars
            rating={rating}
            onRatingChange={handleRatingChange}
            size={36}
            showValue={false}
            maxRating={5}
          />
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
    marginBottom: SPACING.md,
  },

  successIcon: {
    width: 58,
    height: 58,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  title: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },

  card: {
    marginBottom: SPACING.md,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  label: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },

  value: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },

  earningRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  earningLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  earningAmount: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primaryDark,
  },

  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  paymentInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },

  paymentTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xxs,
  },

  paymentDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  ratingCard: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  ratingTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background,
  },
});