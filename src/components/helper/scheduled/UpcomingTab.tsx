import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import { Loading, Message, Row, styles } from './shared';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { helperService } from '../../../services/helperService';
import type { HelperWorkflowBooking } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { platformAlert } from '../../../utils/platformAlert';
import {
  getScheduledErrorMessage,
  getScheduledProgress,
  isFutureCommitment,
  needsReconfirmation,
} from '../../../utils/scheduledFulfilment';

export default function UpcomingTab() {
  const [page, setPage] = useState<{ jobs: HelperWorkflowBooking[]; total: number; at: number } | null>(
    null
  );
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [size, setSize] = useState(20);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const result = await helperService.getUpcomingScheduled(0, size);
      if (request !== requestRef.current) return;
      setPage({ jobs: result.content, total: result.totalElements, at: Date.now() });
      setError('');
    } catch (err) {
      if (request === requestRef.current) setError(getScheduledErrorMessage(parseApiError(err)));
    }
  }, [size]);

  const refresh = useCallback(() => void load(), [load]);
  useFocusedPoll(refresh, 30000);

  const respond = async (job: HelperWorkflowBooking, available: boolean) => {
    const generation =
      job.scheduled_fulfilment?.assignment_generation ?? job.assignment_generation;
    if (busyId || generation === undefined) return;
    setBusyId(job.id);
    try {
      await helperService.reconfirm(job.id, available, generation);
      platformAlert.success(
        'Answer recorded',
        available ? 'You are confirmed for this job.' : 'You are no longer assigned to this job.'
      );
    } catch (err) {
      platformAlert.error('Could not record answer', getScheduledErrorMessage(parseApiError(err)));
    } finally {
      // Always show the server's outcome, including after a conflict.
      await load();
      setBusyId(null);
    }
  };

  if (!page) return error ? <Message text={error} onRetry={refresh} /> : <Loading />;

  return (
    <View style={styles.list}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {page.jobs.length === 0 ? <Message text="No upcoming scheduled jobs." /> : null}
      {page.jobs.map((job) => {
        const progress = job.scheduled_fulfilment;
        const canAnswer =
          progress?.status === 'HELPER_COMMITTED' &&
          needsReconfirmation(progress.reconfirmation_status);
        return (
          <AppCard key={job.id}>
            <Text style={styles.title}>{job.category}</Text>
            <Text style={styles.meta}>
              {formatScheduledAt(progress?.scheduled_at ?? job.scheduled_at) ?? 'Time unavailable'}
            </Text>
            <Row label="Status" value={getScheduledProgress(progress?.status).label} />
            <Row label="Reconfirmation" value={progress?.reconfirmation_status ?? 'Not yet answered'} />
            <Row label="Readiness" value={progress?.readiness_status ?? 'Pending'} />

            {canAnswer ? (
              <View style={styles.actions}>
                <Text style={styles.meta}>Are you still available for this job?</Text>
                <AppButton
                  title="Yes, I am available"
                  onPress={() => void respond(job, true)}
                  disabled={busyId !== null}
                  fullWidth
                />
                <AppButton
                  title="No, I cannot attend"
                  variant="outline"
                  onPress={() =>
                    platformAlert.confirm(
                      'Cannot attend?',
                      'You will be removed from this job. This cannot be undone.',
                      () => void respond(job, false),
                      { confirmLabel: 'I cannot attend' }
                    )
                  }
                  disabled={busyId !== null}
                  fullWidth
                />
              </View>
            ) : null}

            {isFutureCommitment(job, page.at) ? (
              <Text style={styles.meta}>
                Before the service, go online and keep location turned on.
              </Text>
            ) : (
              <View style={styles.actions}>
                <Text style={styles.meta}>Due soon. Go online and keep location turned on.</Text>
                <AppButton
                  title="Open job"
                  onPress={() => router.replace('/helper/(tabs)')}
                  fullWidth
                />
              </View>
            )}
          </AppCard>
        );
      })}
      {page.total > page.jobs.length ? (
        <AppButton title="Show more" variant="outline" onPress={() => setSize(size + 20)} />
      ) : null}
    </View>
  );
}
