import { ScrollView, StyleSheet, Text, View } from 'react-native';

import WeeklyEarningsCard from '../../../components/helper/earnings/WeeklyEarningsCard';
import RecentJobCard from '../../../components/helper/earnings/RecentJobCard';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../../constants/theme';

export default function HelperEarningsScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>FINANCIAL OVERVIEW</Text>
          <Text style={styles.title}>Earnings</Text>
          <Text style={styles.subtitle}>
            Track your work and weekly income.
          </Text>
        </View>

        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>₹</Text>
        </View>
      </View>

      {/* Weekly earnings */}
      <WeeklyEarningsCard />

      {/* Recent jobs */}
      <View style={styles.section}>
        <View style={styles.recentJobsHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent jobs</Text>
            <Text style={styles.sectionSubtitle}>
              Your latest completed work
            </Text>
          </View>

          <View style={styles.payoutBadge}>
            <View style={styles.payoutDot} />
            <Text style={styles.payoutBadgeText}>Weekly payout</Text>
          </View>
        </View>

        <View style={styles.jobsList}>
          <RecentJobCard
            service="Cleaning"
            date="Today"
            amount={360}
            duration="90 min"
            paymentStatus="Awaiting payment"
          />

          <RecentJobCard
            service="Errands"
            date="Fri"
            amount={400}
            duration="120 min"
            paymentStatus="Paid"
          />

          <RecentJobCard
            service="Cleaning"
            date="Fri"
            amount={480}
            duration="120 min"
            paymentStatus="Paid"
          />
        </View>
      </View>

      {/* Payout information */}
      <View style={styles.payoutInfoCard}>
        <View style={styles.payoutInfoIcon}>
          <Text style={styles.payoutInfoIconText}>↗</Text>
        </View>

        <View style={styles.payoutInfoContent}>
          <Text style={styles.payoutInfoTitle}>How payouts work</Text>
          <Text style={styles.payoutInfoDescription}>
            Your earnings are processed weekly by Dosth. Completed jobs
            are included in your upcoming payout cycle.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },

  eyebrow: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.5,
    marginBottom: SPACING.xs,
  },

  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
  },

  headerBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerBadgeText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },

  section: {
    marginTop: SPACING.xl,
  },

  recentJobsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
  },

  payoutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    gap: 6,
  },

  payoutDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },

  payoutBadgeText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  jobsList: {
    gap: SPACING.md,
  },

  payoutInfoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 18,
    padding: SPACING.md,
    marginTop: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  payoutInfoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },

  payoutInfoIconText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  payoutInfoContent: {
    flex: 1,
  },

  payoutInfoTitle: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.xs,
  },

  payoutInfoDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },
});