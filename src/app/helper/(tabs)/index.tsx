import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  ActivityIndicator,
  BackHandler,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '../../../context/authContext';
import { helperService } from '../../../services/helperService';
import type {
  HelperDashboard,
  HelperJobOffer,
  HelperLocationRequest,
  HelperWorkflowBooking,
} from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { sendLocationWithStaleRetry } from '../../../utils/helperLocationSync';
import { selectNextValidOffer } from '../../../utils/helperOfferPolling';
import { platformAlert } from '../../../utils/platformAlert';
import { getHelperDisplayName } from '../../../utils/helperNickname';
import { getBookingAmount } from '../../../utils/jobSession';
import { getScheduledErrorMessage, isFutureCommitment } from '../../../utils/scheduledFulfilment';
import ScheduledEntryCard from '../../../components/helper/scheduled/ScheduledEntryCard';
import ScheduledRequestPopup from '../../../components/helper/scheduled/ScheduledRequestPopup';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../../constants/theme';

import HelperHeader from '../../../components/helper/dashboard/HelperHeader';
import ShrinkIn from '../../../components/helper/dashboard/ShrinkIn';
import AvailabilityCard from '../../../components/helper/dashboard/AvailabilityCard';
import TodayStats from '../../../components/helper/dashboard/TodayStats';
import HelperStanding from '../../../components/helper/dashboard/HelperStanding';
import { DutyPill, HowYouGetJobs } from '../../../components/helper/dashboard/DutySheet';
import DosthMark from '../../../components/helper/dashboard/DosthMark';
import LocationPreview from '../../../components/helper/dashboard/LocationPreview';
import WaitingForJob from '../../../components/helper/dashboard/WaitingForJob';

import JobRequestSheet from '../../../components/helper/jobs/JobRequestSheet';
import JobNavigationSheet from '../../../components/helper/jobs/JobNavigationSheet';
import StartJobCode from '../../../components/helper/jobs/StartJobCode';
import JobTimer from '../../../components/helper/jobs/JobTimer';
import JobCompletionCard from '../../../components/helper/jobs/JobCompletionCard';
import AppDialogHost from '../../../components/common/AppDialogHost';

type JobStage = 'navigation' | 'otp' | 'active' | 'completed';

class ArrivalLocationError extends Error {}

async function acquireFreshLocation(requestPermission: boolean): Promise<HelperLocationRequest> {
  let permission = await Location.getForegroundPermissionsAsync();
  if (permission.status !== 'granted' && requestPermission) {
    permission = await Location.requestForegroundPermissionsAsync();
  }
  if (permission.status !== 'granted') {
    throw new ArrivalLocationError(
      permission.canAskAgain
        ? 'Location permission is needed to confirm arrival. Allow location access and try again.'
        : 'Location access is blocked. Enable it in device settings, then try again.',
    );
  }
  if (!(await Location.hasServicesEnabledAsync())) {
    throw new ArrivalLocationError('Turn on device location services to confirm arrival.');
  }

  return new Promise<HelperLocationRequest>((resolve, reject) => {
    let subscription: Location.LocationSubscription | null = null;
    let settled = false;
    const timeout = setTimeout(() => {
      finish(new ArrivalLocationError('Could not get a fresh GPS fix. Move to an open area and try again.'));
    }, 15000);

    const finish = (error?: Error, location?: HelperLocationRequest) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      void subscription?.remove();
      if (error) reject(error);
      else if (location) resolve(location);
      else reject(new ArrivalLocationError('Could not get a fresh GPS fix. Try again.'));
    };

    void Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 1000, distanceInterval: 0 },
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const capturedAt = new Date(position.timestamp);
        const ageMs = Date.now() - capturedAt.getTime();
        if (
          !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
          !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
          accuracy == null || !Number.isFinite(accuracy) || accuracy <= 0 || accuracy > 1000 ||
          !Number.isFinite(capturedAt.getTime()) || ageMs < -30000 || ageMs > 30000
        ) return;
        finish(undefined, {
          latitude,
          longitude,
          accuracy_meters: accuracy,
          captured_at: capturedAt.toISOString(),
        });
      },
    ).then((nextSubscription) => {
      subscription = nextSubscription;
      if (settled) void subscription.remove();
    }).catch(() => {
      finish(new ArrivalLocationError('Could not get a GPS fix. Move to an open area and try again.'));
    });
  });
}

export default function HelperHomeScreen() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState<HelperDashboard | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [isTogglingAvailability, setIsTogglingAvailability] = useState(false);

  const [pendingOffer, setCurrentOffer] = useState<HelperJobOffer | null>(null);
  const [activeBooking, setActiveBooking] = useState<HelperWorkflowBooking | null>(null);
  const [jobStage, setJobStage] = useState<JobStage>('navigation');
  const [countdownSeconds, setCountdownSeconds] = useState(30);
  const currentOffer = countdownSeconds > 0 ? pendingOffer : null;
  const [isSubmittingJobAction, setIsSubmittingJobAction] = useState(false);
  const [workflowsDisabled, setWorkflowsDisabled] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [currentHelperLocation, setCurrentHelperLocation] = useState<HelperLocationRequest | null>(null);
  const locationUpdateInFlight = useRef<Promise<boolean> | null>(null);
  const gpsSyncEnabledRef = useRef(false);

  const isOnline = dashboard?.availability?.status === 'ONLINE';

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return undefined;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        BackHandler.exitApp();
        return true;
      });
      return () => sub.remove();
    }, [])
  );
  const isMountedRef = useRef(true);
  const dashboardRequestIdRef = useRef(0);
  const offerPollEpochRef = useRef(0);
  const offerPollInFlightIdRef = useRef(0);
  const offerPollSequenceRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      gpsSyncEnabledRef.current = false;
      offerPollEpochRef.current += 1;
    };
  }, []);

  const loadDashboard = useCallback(() => {
    const requestId = ++dashboardRequestIdRef.current;
    return helperService
      .getDashboard()
      .then(async (data) => {
        if (!isMountedRef.current || requestId !== dashboardRequestIdRef.current) {
          return;
        }
        setDashboardError('');
        setDashboard(data);
        gpsSyncEnabledRef.current = data.availability?.status === 'ONLINE';

        // Resume an assigned booking, skipping scheduled jobs that are not due yet
        if (data.active_bookings?.length > 0 && !activeBooking) {
          for (const candidate of data.active_bookings) {
            try {
              const fullBooking = await helperService.getBookingDetails(candidate.booking_id);
              if (!isMountedRef.current || requestId !== dashboardRequestIdRef.current) {
                return;
              }
              if (isFutureCommitment(fullBooking, Date.now())) continue;
              setActiveBooking(fullBooking);
              setJobStage(fullBooking.status === 'STARTED' ? 'active' : 'navigation');
              break;
            } catch {
              // HelperWorkflowController may be disabled on backend
            }
          }
        }
      })
      .catch((error) => {
        if (!isMountedRef.current || requestId !== dashboardRequestIdRef.current) {
          return;
        }
        setDashboardError(parseApiError(error).userMessage);
      })
      .finally(() => {
        if (isMountedRef.current && requestId === dashboardRequestIdRef.current) {
          setIsLoadingDashboard(false);
        }
      });
  }, [activeBooking]);

  useEffect(() => {
    return () => {
      dashboardRequestIdRef.current += 1;
    };
  }, [loadDashboard]);

  // Today's earnings and job counts can change while another tab is open.
  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard])
  );

  const sendCurrentLocation = useCallback((requestPermission = false): Promise<boolean> => {
    if (!isMountedRef.current || !gpsSyncEnabledRef.current) return Promise.resolve(false);
    if (locationUpdateInFlight.current) return locationUpdateInFlight.current;
    const request = (async () => {
      try {
        const result = await sendLocationWithStaleRetry(
          () => acquireFreshLocation(requestPermission),
          (payload) => helperService.updateLocation(payload),
          () => isMountedRef.current && gpsSyncEnabledRef.current
        );
        if (!result) return false;
        const { availability, location } = result;
        gpsSyncEnabledRef.current = availability.status === 'ONLINE';
        if (!isMountedRef.current || !gpsSyncEnabledRef.current) return false;
        setCurrentHelperLocation(location);
        setDashboard((previous) => previous ? { ...previous, availability } : previous);
        setLocationError('');
        return true;
      } catch (error) {
        if (isMountedRef.current && gpsSyncEnabledRef.current) {
          setLocationError(error instanceof Error ? error.message : parseApiError(error).userMessage);
        }
        return false;
      }
    })();
    locationUpdateInFlight.current = request;
    void request.finally(() => {
      if (locationUpdateInFlight.current === request) locationUpdateInFlight.current = null;
    });
    return request;
  }, []);

  useEffect(() => {
    if (!isOnline || !gpsSyncEnabledRef.current) return;
    void sendCurrentLocation();
    const timer = setInterval(() => void sendCurrentLocation(), 25000);
    return () => clearInterval(timer);
  }, [isOnline, sendCurrentLocation]);

  // What the switch shows while the server is still answering.
  const [pendingOnline, setPendingOnline] = useState<boolean | null>(null);

  // The latest tap wins, even while an earlier request is still running.
  const wantedOnlineRef = useRef(false);
  const toggleInFlightRef = useRef(false);

  const handleToggleAvailability = async (requestedOnline: boolean) => {
    wantedOnlineRef.current = requestedOnline;
    setPendingOnline(requestedOnline);
    if (!requestedOnline) gpsSyncEnabledRef.current = false;
    if (toggleInFlightRef.current) return;
    toggleInFlightRef.current = true;
    setIsTogglingAvailability(true);
    const wasGpsSyncEnabled = gpsSyncEnabledRef.current;
    let nextOnline = requestedOnline;

    try {
      let availability;
      do {
        nextOnline = wantedOnlineRef.current;
        availability = await helperService.setAvailability(nextOnline);
      } while (wantedOnlineRef.current !== nextOnline);
      gpsSyncEnabledRef.current = availability.status === 'ONLINE';
      setDashboard((prev) => (prev ? { ...prev, availability } : prev));
      setPendingOnline(null);
      if (nextOnline) {
        setWorkflowsDisabled(false);
        if (gpsSyncEnabledRef.current) {
          void sendCurrentLocation(true);
        } else {
          setCurrentHelperLocation(null);
        }
      } else {
        offerPollEpochRef.current += 1;
        setCurrentOffer(null);
        setCurrentHelperLocation(null);
        setLocationError('');
        setCountdownSeconds(0);
      }
    } catch (error) {
      gpsSyncEnabledRef.current = wasGpsSyncEnabled;
      platformAlert.error('Availability Error', parseApiError(error).userMessage);
    } finally {
      setPendingOnline(null);
      toggleInFlightRef.current = false;
      setIsTogglingAvailability(false);
    }
  };

  // Poll with bounded backoff and retry after the app resumes so a temporary
  // workflow 404 cannot remain latched until availability is toggled.
  useEffect(() => {
    if (!isOnline || activeBooking) return;
    let cancelled = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const pollOffers = async () => {
      if (cancelled || offerPollInFlightIdRef.current !== 0) return;
      const pollId = ++offerPollSequenceRef.current;
      const requestEpoch = offerPollEpochRef.current;
      offerPollInFlightIdRef.current = pollId;
      let nextDelay = 6000;
      try {
        const page = await helperService.getJobRequests(0, 5);
        if (!isMountedRef.current || cancelled || requestEpoch !== offerPollEpochRef.current) return;
        failures = 0;
        setWorkflowsDisabled(false);
        // Future commitments have their own 30-second popup and the Offers list.
        const { offer, countdownSeconds: nextCountdown } = selectNextValidOffer(
          page.content.filter((item) => item.future_commitment_required !== true)
        );
        setCurrentOffer(offer);
        setCountdownSeconds(nextCountdown);
      } catch (error) {
        if (!isMountedRef.current || cancelled || requestEpoch !== offerPollEpochRef.current) {
          return;
        }
        const parsed = parseApiError(error);
        if (parsed.status === 404) {
          setWorkflowsDisabled(true);
        }
        failures += 1;
        nextDelay = Math.min(60000, 6000 * 2 ** Math.min(failures, 4));
      } finally {
        if (offerPollInFlightIdRef.current === pollId) {
          offerPollInFlightIdRef.current = 0;
        }
        if (!cancelled) timer = setTimeout(pollOffers, nextDelay);
      }
    };

    void pollOffers();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        if (timer) clearTimeout(timer);
        failures = 0;
        void pollOffers();
      }
    });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      appStateSubscription.remove();
      offerPollEpochRef.current += 1;
      offerPollInFlightIdRef.current = 0;
    };
  }, [isOnline, activeBooking]);

  // Countdown tick when offer is visible
  useEffect(() => {
    if (!currentOffer) return;

    const interval = setInterval(() => {
      setCountdownSeconds((seconds) => (seconds > 0 ? seconds - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentOffer]);

  useEffect(() => {
    if (currentOffer && countdownSeconds <= 0) {
      setCurrentOffer(null);
    }
  }, [currentOffer, countdownSeconds]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void loadDashboard();
      if (activeBooking) {
        void helperService.getBookingDetails(activeBooking.id).then((latest) => {
          if (['CANCELLED', 'NO_HELPER', 'COMPLETED', 'PAID'].includes(latest.status)) {
            setActiveBooking(null);
            setJobStage('navigation');
          } else {
            setActiveBooking(latest);
            setJobStage(latest.status === 'STARTED' ? 'active' : latest.status === 'ARRIVED' || latest.display_state === 'ARRIVED' || Boolean(latest.timeline?.arrived_at) ? 'otp' : 'navigation');
          }
        }).catch((error) => setDashboardError(parseApiError(error).userMessage));
      }
      if (isOnline) void sendCurrentLocation();
    });
    return () => subscription.remove();
  }, [activeBooking, isOnline, loadDashboard, sendCurrentLocation]);
  // Refresh the running job so an approved extension reaches the helper's screen.
  const activeBookingId = activeBooking?.id;
  useEffect(() => {
    if (jobStage !== 'active' || !activeBookingId) return;
    let cancelled = false;

    const refresh = async () => {
      try {
        const latest = await helperService.getBookingDetails(activeBookingId);
        if (cancelled || latest.status !== 'STARTED') return;
        setActiveBooking((previous) => {
          if (previous?.id !== latest.id || previous.status !== 'STARTED') return previous;
          const next = { ...previous, ...latest };
          // Keep the same object when nothing shown has changed, to avoid reloading the dashboard.
          const shown = (booking: HelperWorkflowBooking) =>
            JSON.stringify([booking.started_at, booking.estimated_hours, getBookingAmount(booking)]);
          return shown(next) === shown(previous) ? previous : next;
        });
      } catch {
        // Keep the last known details and try again on the next poll.
      }
    };

    void refresh();
    const timer = setInterval(() => void refresh(), 10000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [jobStage, activeBookingId]);

  const handleReject = async () => {
    if (!currentOffer || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      await helperService.rejectBooking(currentOffer.booking_id);
      offerPollEpochRef.current += 1;
      setCurrentOffer(null);
      setCountdownSeconds(0);
    } catch (error) {
      platformAlert.error('Reject Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleAccept = async () => {
    if (!currentOffer || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      const booking = await helperService.acceptBooking(currentOffer.booking_id);
      offerPollEpochRef.current += 1;
      setCurrentOffer(null);
      setCountdownSeconds(0);
      if (isFutureCommitment(booking, Date.now())) {
        platformAlert.success('Job accepted', 'Find it under Scheduled jobs.');
      } else {
        setActiveBooking(booking);
        setJobStage('navigation');
      }
      void loadDashboard();
    } catch (error) {
      platformAlert.error('Accept Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleArrived = async () => {
    if (!activeBooking || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    setLocationError('');
    try {
      if (!(await sendCurrentLocation(true))) {
        throw new Error('A fresh GPS location is required to confirm arrival. Retry location, then tap arrived again.');
      }
      if (activeBooking.status === 'ASSIGNED') {
        await helperService.markEnRoute(activeBooking.id);
      }
      let updated: HelperWorkflowBooking;
      try {
        updated = await helperService.markArrived(activeBooking.id);
      } catch (arrivalError) {
        updated = await helperService.getBookingDetails(activeBooking.id).catch(() => {
          throw arrivalError;
        });
      }
      const arrivalConfirmed = (booking: HelperWorkflowBooking) =>
        booking.status === 'ARRIVED' || booking.display_state === 'ARRIVED' || Boolean(booking.timeline?.arrived_at);
      if (!arrivalConfirmed(updated)) {
        updated = await helperService.getBookingDetails(activeBooking.id);
      }
      if (!arrivalConfirmed(updated)) {
        throw new Error('Arrival was not confirmed by the server. Refresh the booking and try again.');
      }
      setActiveBooking(updated);
      setJobStage('otp');
    } catch (error) {
      const message = parseApiError(error).userMessage;
      setLocationError(message);
      platformAlert.error('Could Not Confirm Arrival', message);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleVerifyStartCode = async (code: string) => {
    if (!activeBooking) throw new Error('No active booking found.');
    try {
      const started = await helperService.startJob(activeBooking.id, code);
      setActiveBooking(started);
    } catch (error) {
      throw new Error(getScheduledErrorMessage(parseApiError(error)));
    }
  };

  const handleStartJob = () => {
    setJobStage('active');
  };

  const handleCancelJob = async () => {
    if (!activeBooking || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      await helperService.cancelBooking(activeBooking.id, 'Cancelled by helper');
      setActiveBooking(null);
      setJobStage('navigation');
      void loadDashboard();
    } catch (error) {
      platformAlert.error('Cancel Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleCompleteJob = async () => {
    if (!activeBooking || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      const completed = await helperService.completeJob(activeBooking.id);
      setActiveBooking(completed);
      setJobStage('completed');
      void loadDashboard();
    } catch (error) {
      platformAlert.error('Completion Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleCompletionDone = () => {
    setActiveBooking(null);
    setJobStage('navigation');
    void loadDashboard();
  };

  if (isLoadingDashboard) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.stateText}>Loading helper dashboard...</Text>
      </View>
    );
  }

  if (dashboardError && !dashboard) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.errorText}>{dashboardError}</Text>
        <Pressable onPress={() => void loadDashboard()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const profile = dashboard?.profile;
  const displayName = getHelperDisplayName(profile, user);
  const todayEarned = Number(dashboard?.today_earnings?.totalEarned ?? 0);
  const completedJobs = dashboard?.completed_jobs ?? 0;
  const activeCount = dashboard?.active_booking_count ?? 0;
  const rating = Number(profile?.rating_average ?? 0);
  const acceptanceRate = Math.round(Number(profile?.acceptance_rate ?? 0));

  const completionActualMinutes =
    activeBooking?.billing_summary?.actualMinutes ??
    activeBooking?.recorded_bill?.actualMinutes ??
    (activeBooking?.started_at && activeBooking?.ended_at
      ? Math.max(
          0,
          Math.round(
            (new Date(activeBooking.ended_at).getTime() -
              new Date(activeBooking.started_at).getTime()) /
              60000
          )
        )
      : activeBooking?.elapsed_seconds != null
      ? Math.round(activeBooking.elapsed_seconds / 60)
      : undefined);

  const completionTimeWorked =
    completionActualMinutes != null
      ? completionActualMinutes >= 60
        ? `${Math.floor(completionActualMinutes / 60)} h ${completionActualMinutes % 60} min`
        : `${completionActualMinutes} min`
      : undefined;

  const completionPaidMinutes =
    activeBooking?.billing_summary?.billableMinutes ??
    activeBooking?.recorded_bill?.billableMinutes ??
    undefined;

  const completionEarning =
    activeBooking?.posted_earnings?.totalEarned ??
    activeBooking?.billing_summary?.split?.helperEarning;

  const completionPaymentStatus: 'Paid' | 'Pending' =
    activeBooking?.status === 'PAID' ||
    activeBooking?.earnings_state === 'POSTED_PAYMENT_LEDGER'
      ? 'Paid'
      : 'Pending';

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {(pendingOnline ?? isOnline) ? (
          <>
            <LocationPreview mode={activeBooking ? 'navigation' : 'online'} />
            <View style={styles.mapLogo} pointerEvents="none">
              <DosthMark size={40} />
            </View>

            <View style={[styles.content, styles.onlineContent, styles.sheetTop]}>
              {!activeBooking && (
                <>
                  <View style={styles.dutyRow}>
                    <ShrinkIn
                      from={1.8}
                      style={[
                        styles.dutyOutline,
                        dashboard?.availability?.dispatch_ready !== true && styles.dutyOutlineWaiting,
                      ]}
                    >
                      <DutyPill onOff={() => void handleToggleAvailability(false)} />
                    </ShrinkIn>
                  </View>
                  <Text style={styles.sheetTitle}>Looking for jobs near you</Text>
                </>
              )}

              {locationError ? (
                <Pressable onPress={() => void sendCurrentLocation(true)} accessibilityRole="button">
                  <Text style={styles.workflowNotice}>{locationError} Tap to retry.</Text>
                </Pressable>
              ) : null}

              {!currentOffer && !activeBooking && (
                <>
                  <WaitingForJob />
                  {workflowsDisabled ? (
                    <Text style={styles.workflowNotice}>
                      Presence is LIVE on server. Live job dispatch offers require backend property helper.workflows.enabled=true.
                    </Text>
                  ) : null}
                </>
              )}

              {!activeBooking && (
                <>
                  <TodayStats
                    earned={todayEarned}
                    jobs={completedJobs}
                    activeBookings={activeCount}
                    showHeading={false}
                  />
                  <ScheduledEntryCard />
                  <HowYouGetJobs />
                </>
              )}
            </View>
          </>
        ) : (
          <View>
            <HelperHeader name={displayName} />

            <View style={styles.content}>
              <ShrinkIn from={0.85}>
              <AvailabilityCard
                availability={
                  dashboard?.availability && pendingOnline !== null
                    ? { ...dashboard.availability, status: pendingOnline ? 'ONLINE' : 'OFFLINE' }
                    : dashboard?.availability ?? null
                }
                onToggle={(val) => void handleToggleAvailability(val)}
              />
              </ShrinkIn>

              <TodayStats
                earned={todayEarned}
                jobs={completedJobs}
                activeBookings={activeCount}
              />

              <ScheduledEntryCard />

              <HelperStanding
                rating={rating}
                acceptanceRate={acceptanceRate}
                jobsDone={completedJobs}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {isOnline && currentOffer && !activeBooking && (
        <View style={styles.requestOverlay}>
          <JobRequestSheet
            countdownSeconds={countdownSeconds}
            offer={currentOffer}
            isSubmitting={isSubmittingJobAction}
            onAccept={() => void handleAccept()}
            onReject={() => void handleReject()}
          />
        </View>
      )}

      <ScheduledRequestPopup
        suppressed={Boolean(activeBooking) || Boolean(isOnline && currentOffer)}
        onAccepted={() => void loadDashboard()}
      />

      {isOnline && activeBooking && jobStage === 'navigation' && (
        <View style={styles.navigationOverlay}>
          <JobNavigationSheet
            booking={activeBooking}
            onArrived={() => void handleArrived()}
            onCancel={() => void handleCancelJob()}
            isArriving={isSubmittingJobAction}
            helperLocation={currentHelperLocation}
          />
        </View>
      )}

      <Modal
        visible={Boolean(activeBooking && jobStage === 'otp')}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setJobStage('navigation')}
      >
        <View style={styles.otpModal}>
          <StartJobCode
            onBack={() => setJobStage('navigation')}
            onVerifyCode={handleVerifyStartCode}
            onStartJob={handleStartJob}
            codeLength={6}
          />
        </View>
        <AppDialogHost />
      </Modal>

      <Modal
        visible={Boolean(activeBooking && jobStage === 'active')}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {}}
      >
        <JobTimer
          booking={activeBooking}
          onComplete={() => void handleCompleteJob()}
          onRequestOvertime={async (mins) => {
            if (activeBooking) {
              await helperService.requestOvertime(activeBooking.id, mins);
            }
          }}
          onReportDispute={async ({ category, description }) => {
            if (!activeBooking) {
              throw new Error('No active booking selected.');
            }
            await helperService.raiseDispute(
              activeBooking.id,
              description,
              category
            );
          }}
        />
        <AppDialogHost />
      </Modal>

      <Modal
        visible={Boolean(activeBooking && jobStage === 'completed')}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {}}
      >
        <JobCompletionCard
          serviceName={activeBooking?.category}
          address={activeBooking?.address}
          timeWorked={completionTimeWorked}
          paidMinutes={completionPaidMinutes}
          earning={completionEarning}
          paymentStatus={completionPaymentStatus}
          onDone={handleCompletionDone}
          onRatingSubmit={(ratingVal) => {
            if (activeBooking) {
              void helperService
                .rateCustomer(activeBooking.id, ratingVal)
                .catch(() => {});
            }
          }}
        />
        <AppDialogHost />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  mapLogo: {
    position: 'absolute',
    top: SPACING.xl,
    left: SPACING.md,
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FFFFFF',
    elevation: 4,
  },
  sheetTop: { marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFFFFF' },
  dutyOutline: { borderWidth: 2, borderColor: 'transparent', borderRadius: 999, padding: 2 },
  dutyOutlineWaiting: { borderColor: '#FFC619' },
  dutyRow: { alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: '#17152B', marginBottom: 8 },
  requestOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
  },
  navigationOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
  },
  container: {
    flexGrow: 1,
    paddingBottom: SPACING.xxl,
  },
  content: {
    padding: SPACING.lg,
  },
  onlineContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -SPACING.lg,
  },
  workflowNotice: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
  },
  otpModal: {
    flex: 1,
    backgroundColor: '#F7F7F5',
  },
});
