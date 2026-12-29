import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import AppButton from '../../../components/helper/HelperButton';
import AppCard from '../../../components/helper/HelperCard';
import { Loading, Message, styles as shared } from '../../../components/helper/scheduled/shared';
import { helperService } from '../../../services/helperService';
import { parseApiError } from '../../../utils/apiError';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { toCompletedJobs, type HelperJobSummary } from '../../../utils/helperJobs';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';

const PAGE_SIZE = 50;

export default function HelperJobsScreen() {
  const [jobs, setJobs] = useState<HelperJobSummary[] | null>(null);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef(0);

  // The list holds every booking, so keep reading until some finished jobs are found.
  const load = useCallback(async (fromPage: number, previous: HelperJobSummary[]) => {
    const request = ++requestRef.current;
    setIsLoading(true);
    setError('');
    try {
      let page = fromPage;
      let found: HelperJobSummary[] = [];
      let hasMore = true;
      while (hasMore && found.length === 0 && page < fromPage + 5) {
        const result = await helperService.getBookings(page, PAGE_SIZE);
        found = toCompletedJobs(result.content);
        page += 1;
        hasMore = result.content.length > 0 && page * PAGE_SIZE < result.totalElements;
      }
      if (request !== requestRef.current) return;
      const byId = new Map([...previous, ...found].map((job) => [job.id, job]));
      setJobs([...byId.values()]);
      setNextPage(hasMore ? page : null);
    } catch (err) {
      if (request === requestRef.current) setError(parseApiError(err).userMessage);
    } finally {
      if (request === requestRef.current) setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(0, []);
    }, [load])
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Jobs</Text>
      <Text style={shared.meta}>Jobs you have completed. Tap one to see its details.</Text>

      {error ? <Message text={error} onRetry={() => void load(0, [])} /> : null}
      {!jobs && !error ? <Loading /> : null}
      {jobs && jobs.length === 0 && !isLoading ? <Message text="No completed jobs yet." /> : null}

      {(jobs ?? []).map((job) => (
        <Pressable
          key={job.id}
          accessibilityRole="button"
          accessibilityLabel={`${job.category}, booking ${job.id}`}
          onPress={() =>
            router.push({
              pathname: '/helper/(tabs)/job-details' as any,
              params: { bookingId: String(job.id) },
            })
          }
        >
          <AppCard>
            <View style={shared.row}>
              <Text style={shared.title}>{job.category}</Text>
              <Text style={shared.title}>
                {job.amount !== null ? `₹${job.amount.toLocaleString('en-IN')}` : ''}
              </Text>
            </View>
            <Text style={shared.meta}>
              #{job.id} · {formatScheduledAt(job.date) ?? 'Date unavailable'} · {job.status}
            </Text>
            {job.address ? (
              <Text style={shared.meta} numberOfLines={1}>
                {job.address}
              </Text>
            ) : null}
          </AppCard>
        </Pressable>
      ))}

      {nextPage !== null && jobs ? (
        <AppButton
          title="Load more"
          variant="outline"
          loading={isLoading}
          disabled={isLoading}
          onPress={() => void load(nextPage, jobs)}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.md },
  title: { color: COLORS.text, fontSize: FONT_SIZE.xxl, fontWeight: FONT_WEIGHT.bold },
});
