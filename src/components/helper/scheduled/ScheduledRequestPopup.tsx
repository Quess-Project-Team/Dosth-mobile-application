import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import JobRequestSheet from '../jobs/JobRequestSheet';
import { useFocusedPoll } from '../../../hooks/useFocusedPoll';
import { helperService } from '../../../services/helperService';
import type { HelperJobOffer } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import { getScheduledErrorMessage } from '../../../utils/scheduledFulfilment';
import { SCHEDULED_POPUP_SECONDS, selectScheduledPopup } from '../../../utils/workPreferences';

// Kept outside the component so leaving Home and returning does not replay a request.
const firstShown = new Map<number, number>();

type Props = {
  /** True while an instant offer or a running job owns the screen. */
  suppressed: boolean;
  onAccepted: () => void;
};

/** A new scheduled request, shown for 30 seconds. Ignoring it does not reject it. */
export default function ScheduledRequestPopup({ suppressed, onAccepted }: Props) {
  const [popup, setPopup] = useState<{ offer: HelperJobOffer; seconds: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const poll = useCallback(() => {
    if (suppressed) return;
    void helperService
      .getJobRequests(0, 20)
      .then((page) => setPopup(selectScheduledPopup(page.content, firstShown, Date.now())))
      .catch(() => {});
  }, [suppressed]);
  useFocusedPoll(poll, 6000);

  const offerId = popup?.offer.id;
  useEffect(() => {
    if (offerId === undefined) return;
    const timer = setInterval(() => {
      setPopup((current) =>
        current && current.seconds > 1 ? { ...current, seconds: current.seconds - 1 } : null
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [offerId]);

  if (suppressed || !popup) return null;
  const { offer, seconds } = popup;

  const decide = async (accept: boolean) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (accept) {
        await helperService.acceptBooking(offer.booking_id);
        platformAlert.success('Job accepted', 'Find it under Scheduled jobs.');
        onAccepted();
      } else {
        await helperService.rejectBooking(offer.booking_id);
      }
      setPopup(null);
    } catch (err) {
      platformAlert.error(
        accept ? 'Could not accept' : 'Could not decline',
        getScheduledErrorMessage(parseApiError(err))
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <JobRequestSheet
        title="New scheduled job"
        totalSeconds={SCHEDULED_POPUP_SECONDS}
        countdownSeconds={seconds}
        offer={offer}
        isSubmitting={isSubmitting}
        onAccept={() => void decide(true)}
        onReject={() =>
          offer.assignment_mode === 'DIRECT'
            ? platformAlert.confirm(
                'Decline this request?',
                'The customer picked you, so no other helper will be asked.',
                () => void decide(false),
                { confirmLabel: 'Decline' }
              )
            : void decide(false)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10, elevation: 10 },
});
