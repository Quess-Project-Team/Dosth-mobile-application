import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import DisputeStatusBanner from '../../../components/common/DisputeStatusBanner';
import ReportProblemModal from '../../../components/common/ReportProblemModal';
import AppButton from '../../../components/helper/HelperButton';
import AppCard from '../../../components/helper/HelperCard';
import { Loading, Message, Row, styles as shared } from '../../../components/helper/scheduled/shared';
import { helperService } from '../../../services/helperService';
import type { HelperWorkflowBooking } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';

const money = (value: unknown) =>
  value != null && Number.isFinite(Number(value))
    ? `₹${Number(value).toLocaleString('en-IN')}`
    : 'Pending';

const minutes = (value: unknown) => (value != null ? `${value} min` : 'Not available');

export default function HelperJobDetailsScreen() {
  const { bookingId: rawId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = Number(rawId);
  const [result, setResult] = useState<{ id: number; job: HelperWorkflowBooking } | null>(null);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [disputeRefresh, setDisputeRefresh] = useState(0);
  const job = result?.id === bookingId ? result.job : null;

  const load = useCallback(async () => {
    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
      setError('Invalid booking ID.');
      return;
    }
    setError('');
    try {
      setResult({ id: bookingId, job: await helperService.getBookingDetails(bookingId) });
    } catch (err) {
      setError(parseApiError(err).userMessage);
    }
  }, [bookingId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const bill = job?.billing_summary ?? job?.recorded_bill;
  const earning = job?.posted_earnings?.totalEarned ?? job?.billing_summary?.split?.helperEarning;
  const paid = job?.status === 'PAID' || job?.earnings_state === 'POSTED_PAYMENT_LEDGER';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppButton
        title="Back to Jobs"
        variant="outline"
        size="small"
        onPress={() => router.replace('/helper/(tabs)/jobs' as any)}
      />
      {error ? <Message text={error} onRetry={() => void load()} /> : null}
      {!job && !error ? <Loading /> : null}

      {job ? (
        <>
          <Text style={styles.title}>{job.category}</Text>
          <Text style={shared.meta}>Booking #{job.id}</Text>

          <AppCard>
            <Text style={shared.title}>Job</Text>
            <Row label="Status" value={job.status} />
            <Row label="Booking type" value={job.booking_type ?? 'Not available'} />
            {job.customer_name ? <Row label="Customer" value={job.customer_name} /> : null}
            <Row label="Address" value={job.address || 'Not available'} />
            {job.tasks?.length ? (
              <Row label="Tasks" value={job.tasks.map((task) => task.name).join(', ')} />
            ) : null}
          </AppCard>

          <AppCard>
            <Text style={shared.title}>Time</Text>
            <Row label="Scheduled for" value={formatScheduledAt(job.scheduled_at) ?? 'Instant booking'} />
            <Row label="Started" value={formatScheduledAt(job.started_at) ?? 'Not available'} />
            <Row label="Ended" value={formatScheduledAt(job.ended_at) ?? 'Not available'} />
            <Row label="Time worked" value={minutes(bill?.actualMinutes)} />
            <Row label="Paid duration" value={minutes(bill?.billableMinutes)} />
          </AppCard>

          <AppCard>
            <Text style={shared.title}>Payment</Text>
            <Row label="Booking total" value={money(bill?.totalAmount)} />
            <Row label="Your earning" value={money(earning)} />
            <Row label="Payment status" value={paid ? 'Paid' : 'Pending'} />
          </AppCard>

          <DisputeStatusBanner
            bookingId={job.id}
            fetchDisputes={helperService.getDisputes}
            refreshTrigger={disputeRefresh}
          />
          <AppButton title="Report a problem" variant="outline" onPress={() => setReporting(true)} />
          <ReportProblemModal
            visible={reporting}
            bookingId={job.id}
            onClose={() => setReporting(false)}
            onSubmit={async ({ category, description }) => {
              await helperService.raiseDispute(job.id, description, category);
            }}
            onSubmitted={() => setDisputeRefresh((n) => n + 1)}
          />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.md },
  title: { color: COLORS.text, fontSize: FONT_SIZE.xxl, fontWeight: FONT_WEIGHT.bold },
});
