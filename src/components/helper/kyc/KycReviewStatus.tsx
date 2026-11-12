import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../common/AppButton';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface KycReviewStatusProps {
  submittedAt: string;
  onCheckStatus: () => void;
}

export default function KycReviewStatus({
  submittedAt,
  onCheckStatus,
}: KycReviewStatusProps) {
  return (
    <View style={styles.container}>
      {/* Main content */}
      <View>
        {/* Status badge */}
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            In review
          </Text>
        </View>

        {/* Heading */}
        <Text style={styles.heading}>
          We are checking{' \n'}your documents
        </Text>

        <Text style={styles.description}>
          You will get a notification as soon as a decision
          is made. This usually takes one working day.
        </Text>

        {/* Verification timeline */}
        <View style={styles.timelineCard}>
          {/* Documents submitted */}
          <View style={styles.timelineItem}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="checkmark"
                size={18}
                color={COLORS.textInverse}
              />
            </View>

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitle}>
                Documents submitted
              </Text>

              <Text style={styles.itemDescription}>
                {submittedAt}
              </Text>
            </View>
          </View>

          {/* Review in progress */}
          <View style={styles.timelineItem}>
            <View style={styles.activeIcon} />

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitle}>
                Review in progress
              </Text>

              <Text style={styles.itemDescription}>
                A Dosth reviewer is checking your ID and
                address.
              </Text>
            </View>
          </View>

          {/* Approved */}
          <View style={styles.timelineItem}>
            <View style={styles.pendingIcon} />

            <View style={styles.timelineContent}>
              <Text style={styles.itemTitle}>
                Approved
              </Text>

              <Text style={styles.itemDescription}>
                You can go online and receive jobs.
              </Text>
            </View>
          </View>
        </View>

        {/* Additional information */}
        <Text style={styles.infoText}>
          If a document is unclear we will tell you which
          one to upload again and why.
        </Text>
      </View>

      {/* Bottom action */}
      <View style={styles.footer}>
        <AppButton
          title="Check status"
          onPress={onCheckStatus}
          variant="outline"
          fullWidth
          size="large"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },

  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF3CD',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.lg,
  },

  statusText: {
    color: '#9A4D00',
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  heading: {
    color: COLORS.text,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.md,
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },

  timelineCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },

  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },

  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#087F73',
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIcon: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 4,
    borderColor: '#087F73',
  },

  pendingIcon: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
    borderColor: '#C5CCC7',
  },

  timelineContent: {
    flex: 1,
  },

  itemTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: 2,
  },

  itemDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },

  infoText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
    marginTop: SPACING.lg,
  },

  footer: {
    paddingTop: SPACING.lg,
  },
});