import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../common/AppButton';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { customerBookingService } from '../../../services/customerBookingService';
import type { ScheduledFulfilment } from '../../../types/scheduled';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import {
  getScheduledErrorMessage,
  getScheduledProgress,
  isScheduledUnavailable,
  PROGRESS_STEPS,
} from '../../../utils/scheduledFulfilment';
import { BORDER_RADIUS, COLORS, SPACING } from '../../../constants/theme';

const CANCELLABLE = [
  'REQUEST_RECORDED',
  'ADVANCE_ASSIGNMENT_PENDING',
  'HELPER_COMMITTED',
  'HELPER_RECONFIRMED',
  'REPLACEMENT_IN_PROGRESS',
];

type Props = {
  bookingId: number;
  /** Called when the status or assigned helper changes, and after cancelling. */
  onChanged: () => void;
  onProgress?: (progress: ScheduledFulfilment) => void;
  /** Replaces the status text while a picked helper has not answered yet. */
  waitingLabel?: string;
};

/** Progress of a scheduled booking. Renders nothing when the backend has no SSFE. */
export default function ScheduledProgressCard({
  bookingId,
  onChanged,
  onProgress,
  waitingLabel,
}: Props) {
  const [progress, setProgress] = useState<ScheduledFulfilment | null>(null);
  const [error, setError] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const lastKeyRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await customerBookingService.getScheduledFulfilment(bookingId);
      setProgress(next);
      setError('');
      onProgress?.(next);
      const key = `${next.status}:${next.assignment_generation}`;
      if (lastKeyRef.current !== null && lastKeyRef.current !== key) onChanged();
      lastKeyRef.current = key;
    } catch (err) {
      const parsed = parseApiError(err);
      // Keep the plain booking details when the feature is off.
      if (!isScheduledUnavailable(parsed)) setError(getScheduledErrorMessage(parsed));
    }
  }, [bookingId, onChanged, onProgress]);

  const refresh = useCallback(() => void load(), [load]);
  useFocusedPoll(refresh, 20000);

  const cancel = async () => {
    setIsCancelling(true);
    try {
      await customerBookingService.cancelBooking(bookingId, 'Cancelled by customer');
      await load();
      onChanged();
    } catch (err) {
      platformAlert.error('Cancel failed', getScheduledErrorMessage(parseApiError(err)));
    } finally {
      setIsCancelling(false);
    }
  };

  if (!progress) {
    return error ? <Text style={styles.error}>{error}</Text> : null;
  }

  const { label, step, ended } = getScheduledProgress(progress.status);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Scheduled booking</Text>
      <Text style={styles.status}>
        {waitingLabel &&
        (progress.status === 'REQUEST_RECORDED' ||
          progress.status === 'ADVANCE_ASSIGNMENT_PENDING')
          ? waitingLabel
          : label}
      </Text>
      {!ended
        ? PROGRESS_STEPS.map((name, index) => (
            <View key={name} style={styles.row}>
              <Ionicons
                name={index < step ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={index < step ? COLORS.success : COLORS.textSecondary}
              />
              <Text style={styles.stepText}>{name}</Text>
            </View>
          ))
        : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {CANCELLABLE.includes(progress.status) ? (
        <AppButton
          title="Cancel booking"
          variant="outline"
          loading={isCancelling}
          disabled={isCancelling}
          onPress={() =>
            platformAlert.confirm(
              'Cancel this booking?',
              'Your scheduled time will be released.',
              () => void cancel(),
              { confirmLabel: 'Cancel booking', cancelLabel: 'Keep it' }
            )
          }
          fullWidth
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  title: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  status: { color: COLORS.text, fontSize: 14, marginBottom: SPACING.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  stepText: { color: COLORS.textSecondary, fontSize: 13 },
  error: { color: COLORS.error, fontSize: 13 },
});
