import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import AppButton from '../../common/AppButton';
import AppBadge from '../../common/AppBadge';

interface JobTimerProps {
  onComplete: () => void;
}

const JOB_DETAILS = {
  customerName: 'Asha',
  address: '12 Sample Street',
  estimatedMinutes: 120,
  hourlyRate: 300,
};

export default function JobTimer({ onComplete }: JobTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startedAt] = useState(() => new Date());
  const [extensionRequested, setExtensionRequested] = useState(false);

  // Update elapsed service time every second.
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Format elapsed time as HH:MM:SS.
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const formatTime = (value: number) =>
    String(value).padStart(2, '0');

  const elapsedTime = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;

  // Calculate earnings using the mock hourly rate.
  const earnedAmount = Math.floor(
    (elapsedSeconds / 3600) * JOB_DETAILS.hourlyRate,
  );

  const startedTime = startedAt.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const estimatedHours = JOB_DETAILS.estimatedMinutes / 60;

  const isPastEstimate =
    elapsedSeconds >= JOB_DETAILS.estimatedMinutes * 60;

  // Request 30 additional minutes.
  const handleExtensionRequest = () => {
    setExtensionRequested(true);

    Alert.alert(
      'Request sent',
      'Your request for 30 additional minutes has been sent to Asha. Work beyond the estimate will only be paid if approved.',
    );
  };

  // Report a problem with the job.
  const handleReport = () => {
    Alert.alert(
      'Report a problem',
      'Would you like to report an issue with this job?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Report',
          onPress: () => {
            Alert.alert(
              'Report received',
              'Your issue has been recorded for this demo.',
            );
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>Job in progress</Text>

        <AppBadge
          label={`Started ${startedTime}`}
          variant="success"
        />
      </View>

      {/* Timer card */}
      <View style={styles.timerCard}>
        <Text style={styles.sectionLabel}>Time worked</Text>

        <Text style={styles.timerValue}>
          {elapsedTime}
        </Text>

        <Text style={styles.timerDescription}>
          Recorded by Dosth servers. Neither phone can
          change it.
        </Text>
      </View>

      {/* Job information */}
      <View style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Customer</Text>

          <Text style={styles.detailValue}>
            {JOB_DETAILS.customerName} · {JOB_DETAILS.address}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Estimate</Text>

          <Text style={styles.detailValue}>
            {estimatedHours} hours
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Earned so far</Text>

          <Text style={styles.earnedValue}>
            ₹{earnedAmount.toLocaleString('en-IN')}
          </Text>
        </View>
      </View>

      {/* Additional time request */}
      {isPastEstimate && (
        <View style={styles.extensionCard}>
          <View style={styles.extensionHeader}>
            <Text style={styles.extensionTitle}>
              Running past the estimate?
            </Text>

            <AppBadge
              label="Needs approval"
              variant="warning"
            />
          </View>

          <Text style={styles.extensionDescription}>
            Ask the customer for more time. Work beyond
            the estimate is paid only if they approve.
          </Text>

          <AppButton
            title={
              extensionRequested
                ? 'Request sent'
                : 'Request 30 more minutes'
            }
            variant="outline"
            fullWidth
            disabled={extensionRequested}
            onPress={handleExtensionRequest}
            style={styles.extensionButton}
          />
        </View>
      )}

      {/* Bottom actions */}
      <View style={styles.bottomActions}>
        <AppButton
          title="Complete job"
          variant="primary"
          fullWidth
          onPress={onComplete}
          style={styles.completeButton}
        />

        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>
            Problem with this job?
          </Text>

          <Pressable
            onPress={handleReport}
            accessibilityRole="button"
          >
            <Text style={styles.reportButtonText}>
              Report it
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F7F5',
    padding: SPACING.lg,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },

  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  timerCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 188,
  },

  sectionLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  timerValue: {
    fontSize: 52,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginVertical: SPACING.xs,
    fontVariant: ['tabular-nums'],
  },

  timerDescription: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.md,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  detailLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  detailValue: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    textAlign: 'right',
    flexShrink: 1,
  },

  earnedValue: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  extensionCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#F5D78E',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },

  extensionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  extensionTitle: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  extensionDescription: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },

  extensionButton: {
    marginTop: SPACING.md,
  },

  bottomActions: {
    marginTop: 'auto',
    paddingTop: SPACING.lg,
  },

  completeButton: {
    minHeight: 54,
  },

  reportRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.md,
  },

  reportLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  reportButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.error,
    fontWeight: FONT_WEIGHT.semibold,
  },
});