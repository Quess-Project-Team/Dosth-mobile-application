import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import { Loading, Message, styles } from './shared';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { helperService } from '../../../services/helperService';
import type { HelperJobOffer } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { platformAlert } from '../../../utils/platformAlert';
import {
  formatCountdown,
  getOfferSecondsLeft,
  getScheduledErrorMessage,
} from '../../../utils/scheduledFulfilment';

export default function OffersTab() {
  const [data, setData] = useState<{ offers: HelperJobOffer[]; fetchedAt: number } | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const page = await helperService.getJobRequests(0, 20);
      if (request !== requestRef.current) return;
      const fetchedAt = Date.now();
      setNowMs(fetchedAt);
      setData({
        offers: page.content.filter(
          (offer) =>
            offer.future_commitment_required === true &&
            (offer.status === 'PENDING' || offer.status === 'OFFERED')
        ),
        fetchedAt,
      });
      setError('');
    } catch (err) {
      if (request === requestRef.current) setError(getScheduledErrorMessage(parseApiError(err)));
    }
  }, []);

  const refresh = useCallback(() => void load(), [load]);
  useFocusedPoll(refresh, 15000);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const decide = async (offer: HelperJobOffer, accept: boolean) => {
    if (busyId) return;
    setBusyId(offer.booking_id);
    try {
      if (accept) {
        await helperService.acceptBooking(offer.booking_id);
        platformAlert.success('Job accepted', 'It is now listed under Upcoming.');
      } else {
        await helperService.rejectBooking(offer.booking_id);
      }
    } catch (err) {
      platformAlert.error(
        accept ? 'Could not accept' : 'Could not decline',
        getScheduledErrorMessage(parseApiError(err))
      );
    } finally {
      await load();
      setBusyId(null);
    }
  };

  if (!data) return error ? <Message text={error} onRetry={refresh} /> : <Loading />;

  const open = data.offers
    .map((offer) => ({ offer, seconds: getOfferSecondsLeft(offer, data.fetchedAt, nowMs) }))
    .filter((item) => item.seconds > 0);

  return (
    <View style={styles.list}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {open.length === 0 ? <Message text="No scheduled job offers right now." /> : null}
      {open.map(({ offer, seconds }) => (
        <AppCard key={offer.id}>
          <Text style={styles.title}>{offer.category}</Text>
          {offer.assignment_mode === 'DIRECT' ? (
            <Text style={styles.title}>This customer picked you</Text>
          ) : null}
          <Text style={styles.meta}>{formatScheduledAt(offer.scheduled_at) ?? 'Time unavailable'}</Text>
          <Text style={styles.meta}>
            {offer.estimated_hours} hours
            {Number.isFinite(Number(offer.estimate_amount))
              ? ` · Estimated ₹${Number(offer.estimate_amount).toLocaleString('en-IN')}`
              : ''}
          </Text>
          {offer.tasks?.length ? (
            <Text style={styles.meta}>{offer.tasks.map((task) => task.name).join(', ')}</Text>
          ) : null}
          <Text style={styles.meta}>Offer expires in {formatCountdown(seconds)}</Text>
          <Text style={styles.meta}>Accepting commits you to this future time.</Text>
          <View style={styles.actions}>
            <AppButton
              title="Accept"
              onPress={() => void decide(offer, true)}
              loading={busyId === offer.booking_id}
              disabled={busyId !== null}
              fullWidth
            />
            <AppButton
              title="Decline"
              variant="outline"
              onPress={() =>
                offer.assignment_mode === 'DIRECT'
                  ? platformAlert.confirm(
                      'Decline this request?',
                      'The customer picked you, so no other helper will be asked.',
                      () => void decide(offer, false),
                      { confirmLabel: 'Decline' }
                    )
                  : void decide(offer, false)
              }
              disabled={busyId !== null}
              fullWidth
            />
          </View>
        </AppCard>
      ))}
    </View>
  );
}
