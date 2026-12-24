import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../HelperButton';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface KycReviewStatusProps {
  submittedAt: string;
  applicationStatus?: string;
  isChecking?: boolean;
  onCheckStatus: () => void;
}

export default function KycReviewStatus({
  submittedAt,
  applicationStatus = 'SUBMITTED',
  isChecking = false,
  onCheckStatus,
}: KycReviewStatusProps) {
  return (
    <View style={styles.container}>
      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Header */}
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>
            {applicationStatus === 'IN_REVIEW'
              ? 'Under admin review'
              : 'Verification in progress'}
          </Text>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIconContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={34}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.heading}>
            Sit tight, we're reviewing your documents.
          </Text>

          <Text style={styles.description}>
            Your documents have been submitted successfully.
            Our team is verifying your information to get you
            ready for your first job.
          </Text>
        </View>

        {/* Verification Timeline */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineHeading}>
              Verification progress
            </Text>

            <Text style={styles.timelineSubheading}>
              3 steps
            </Text>
          </View>

          {/* Step 1: Completed */}
          <View style={styles.timelineItem}>
            <View style={styles.timelineVisual}>
              <View style={styles.completedIcon}>
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={COLORS.textInverse}
                />
              </View>

              <View style={styles.timelineLineCompleted} />
            </View>

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitle}>
                Documents submitted
              </Text>

              <Text style={styles.itemDescription}>
                {submittedAt}
              </Text>

              <View style={styles.stepBadgeCompleted}>
                <Text style={styles.stepBadgeCompletedText}>
                  Completed
                </Text>
              </View>
            </View>
          </View>

          {/* Step 2: Active */}
          <View style={styles.timelineItem}>
            <View style={styles.timelineVisual}>
              <View style={styles.activeIconOuter}>
                <View style={styles.activeIconInner} />
              </View>

              <View style={styles.timelineLinePending} />
            </View>

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitleActive}>
                Verification underway
              </Text>

              <Text style={styles.itemDescription}>
                Our team is checking your ID and address details.
              </Text>

              <View style={styles.stepBadgeActive}>
                <Text style={styles.stepBadgeActiveText}>
                  In progress
                </Text>
              </View>
            </View>
          </View>

          {/* Step 3: Pending */}
          <View style={[styles.timelineItem, styles.lastTimelineItem]}>
            <View style={styles.timelineVisual}>
              <View style={styles.pendingIcon}>
                <Ionicons
                  name="lock-closed-outline"
                  size={13}
                  color={COLORS.textTertiary}
                />
              </View>
            </View>

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitlePending}>
                You're all set!
              </Text>

              <Text style={styles.itemDescription}>
                Once approved, you can go online and start
                receiving job requests.
              </Text>
            </View>
          </View>
        </View>

        {/* Information Note */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.infoText}>
            Reviews usually take one working day. If anything
            needs to be corrected, we'll notify you with the
            details.
          </Text>
        </View>
      </ScrollView>

      {/* Fixed Bottom Action */}
      <View style={styles.footer}>
        <AppButton
          title="Check verification status"
          onPress={onCheckStatus}
          loading={isChecking}
          disabled={isChecking}
          variant="outline"
          fullWidth
          size="large"
        />

        <View style={styles.footerTrust}>
          <Ionicons
            name="shield-checkmark-outline"
            size={14}
            color={COLORS.textTertiary}
          />

          <Text style={styles.footerTrustText}>
            Your information is handled securely
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },

  /* Status Badge */
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
    marginBottom: SPACING.xl,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.warning,
  },

  statusText: {
    color: COLORS.warning,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  /* Hero */
  hero: {
    marginBottom: SPACING.xl,
  },

  heroIconContainer: {
    width: 68,
    height: 68,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },

  heading: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.md,
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
  },

  /* Timeline Card */
  timelineCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
  },

  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },

  timelineHeading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  timelineSubheading: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
  },

  timelineItem: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SPACING.md,
    minHeight: 88,
  },

  lastTimelineItem: {
    minHeight: 65,
  },

  timelineVisual: {
    width: 26,
    alignItems: 'center',
  },

  completedIcon: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  timelineLineCompleted: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.successLight,
    marginVertical: 4,
  },

  activeIconOuter: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    backgroundColor: COLORS.surface,
  },

  activeIconInner: {
    width: 9,
    height: 9,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  timelineLinePending: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },

  pendingIcon: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  timelineContent: {
    flex: 1,
    paddingBottom: SPACING.lg,
  },

  itemTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: 3,
  },

  itemTitleActive: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: 3,
  },

  itemTitlePending: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    marginBottom: 3,
  },

  itemDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },

  /* Step Badges */
  stepBadgeCompleted: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.sm,
  },

  stepBadgeCompletedText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.semibold,
  },

  stepBadgeActive: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.sm,
  },

  stepBadgeActiveText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.semibold,
  },

  /* Information Card */
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  infoIcon: {
    paddingTop: 1,
  },

  infoText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
  },

  /* Fixed Footer */
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  footerTrust: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },

  footerTrustText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
  },
});