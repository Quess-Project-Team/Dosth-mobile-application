import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppCard from '../HelperCard';
import { styles } from './shared';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { helperService } from '../../../services/helperService';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { needsReconfirmation } from '../../../utils/scheduledFulfilment';

/** Home entry point to scheduled jobs, kept apart from instant offers. */
export default function ScheduledEntryCard() {
  const [counts, setCounts] = useState({ offers: 0, direct: 0, toConfirm: 0 });

  const refresh = useCallback(() => {
    void Promise.all([
      helperService.getJobRequests(0, 20).catch(() => null),
      helperService.getUpcomingScheduled(0, 20).catch(() => null),
    ]).then(([offers, upcoming]) => {
      const open = (offers?.content ?? []).filter(
        (o) =>
          o.future_commitment_required === true &&
          (o.status === 'PENDING' || o.status === 'OFFERED')
      );
      const direct = open.filter((o) => o.assignment_mode === 'DIRECT').length;
      setCounts({
        offers: open.length - direct,
        direct,
        toConfirm: (upcoming?.content ?? []).filter(
          (job) =>
            job.scheduled_fulfilment?.status === 'HELPER_COMMITTED' &&
            needsReconfirmation(job.scheduled_fulfilment.reconfirmation_status)
        ).length,
      });
    });
  }, []);
  useFocusedPoll(refresh, 30000);

  const notes = [
    counts.direct ? `${counts.direct} request(s) for you, answer soon` : '',
    counts.offers ? `${counts.offers} new offer(s)` : '',
    counts.toConfirm ? `${counts.toConfirm} to reconfirm` : '',
  ].filter(Boolean);

  return (
    <Pressable
      onPress={() => router.replace('/helper/(tabs)/scheduled' as any)}
      accessibilityRole="button"
      accessibilityLabel="Scheduled jobs"
    >
      <AppCard>
        <View style={styles.row}>
          <View>
            <Text style={styles.title}>Scheduled jobs</Text>
            <Text style={styles.meta}>
              {notes.length ? notes.join(' · ') : 'Offers, upcoming work and availability'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </View>
      </AppCard>
    </Pressable>
  );
}
