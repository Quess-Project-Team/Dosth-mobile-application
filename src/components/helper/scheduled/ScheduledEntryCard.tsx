import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../HelperCard';
import { styles as shared } from './shared';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { helperService } from '../../../services/helperService';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';
import { needsReconfirmation } from '../../../utils/scheduledFulfilment';
import {
  getOpenScheduledOffers,
  getRenewedWindows,
  isSchedulingActive,
} from '../../../utils/workPreferences';

/** Whether scheduling is set up, or null when that cannot be told. Keeps the schedule topped up. */
async function readSchedulingActive(): Promise<boolean | null> {
  try {
    let preferences = await helperService.getAvailabilityWindows();
    const areas = await helperService.getServiceAreas();
    const renewed = getRenewedWindows(preferences.windows, Date.now());
    if (renewed) {
      preferences = await helperService.saveAvailabilityWindows(renewed).catch(() => preferences);
    }
    return isSchedulingActive(preferences, areas, Date.now());
  } catch {
    return null;
  }
}

/** Home entry point to scheduled jobs, kept apart from instant offers. */
export default function ScheduledEntryCard() {
  const [requests, setRequests] = useState(0);
  const [toConfirm, setToConfirm] = useState(0);
  const [isActive, setIsActive] = useState<boolean | null>(null);

  const refreshRequests = useCallback(() => {
    void helperService
      .getJobRequests(0, 20)
      .then((page) => setRequests(getOpenScheduledOffers(page.content).length))
      .catch(() => {});
  }, []);
  useFocusedPoll(refreshRequests, 10000);

  const refreshSetup = useCallback(() => {
    void readSchedulingActive().then(setIsActive);
    void helperService
      .getUpcomingScheduled(0, 20)
      .then((page) =>
        setToConfirm(
          page.content.filter(
            (job) =>
              job.scheduled_fulfilment?.status === 'HELPER_COMMITTED' &&
              needsReconfirmation(job.scheduled_fulfilment.reconfirmation_status)
          ).length
        )
      )
      .catch(() => {});
  }, []);
  useFocusedPoll(refreshSetup, 60000);

  const inactive = isActive === false;
  const notes = inactive
    ? 'Scheduling is inactive. Tap to set your availability.'
    : toConfirm
      ? `${toConfirm} to reconfirm`
      : 'Offers, upcoming work and availability';

  return (
    <Pressable
      onPress={() =>
        router.replace({
          pathname: '/helper/(tabs)/scheduled' as any,
          params: { section: inactive ? 'preferences' : 'offers' },
        })
      }
      style={styles.entry}
      accessibilityRole="button"
      accessibilityLabel={`Scheduled jobs${requests ? `, ${requests} requests` : ''}${inactive ? ', scheduling inactive' : ''}`}
    >
      <AppCard style={inactive ? styles.inactive : undefined}>
        <View style={shared.row}>
          <View style={styles.flex}>
            <Text style={shared.title}>Scheduled jobs</Text>
            <Text style={shared.meta}>{notes}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </View>
      </AppCard>
      {requests > 0 ? (
        <View style={styles.badge} pointerEvents="none">
          <Text style={styles.badgeText}>{requests > 9 ? '9+' : requests}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Room for the request badge above the card.
  entry: { marginTop: SPACING.sm },
  inactive: { borderColor: COLORS.accent, borderWidth: 2 },
  badge: {
    position: 'absolute',
    top: -8,
    left: -8,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: COLORS.progress,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    elevation: 6,
  },
  badgeText: { color: '#FFFFFF', fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold },
});
