import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '../../../context/authContext';
import { helperService } from '../../../services/helperService';
import type {
  HelperDashboard,
  HelperJobOffer,
  HelperWorkflowBooking,
} from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { selectNextValidOffer } from '../../../utils/helperOfferPolling';
import { platformAlert } from '../../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import HelperHeader from '../../../components/helper/dashboard/HelperHeader';
import AvailabilityCard from '../../../components/helper/dashboard/AvailabilityCard';
import TodayStats from '../../../components/helper/dashboard/TodayStats';
import HelperStanding from '../../../components/helper/dashboard/HelperStanding';
import ServicesOffered from '../../../components/helper/dashboard/ServicesOffered';
import LocationPreview from '../../../components/helper/dashboard/LocationPreview';
import WaitingForJob from '../../../components/helper/dashboard/WaitingForJob';

import JobRequestSheet from '../../../components/helper/jobs/JobRequestSheet';
import JobNavigationSheet from '../../../components/helper/jobs/JobNavigationSheet';
import StartJobCode from '../../../components/helper/jobs/StartJobCode';
import JobTimer from '../../../components/helper/jobs/JobTimer';
import JobCompletionCard from '../../../components/helper/jobs/JobCompletionCard';

type JobStage = 'navigation' | 'otp' | 'active' | 'completed';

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

  const isOnline = dashboard?.availability?.status === 'ONLINE';
  const isMountedRef = useRef(true);
  const dashboardRequestIdRef = useRef(0);
  const offerPollEpochRef = useRef(0);
  const offerPollInFlightIdRef = useRef(0);
  const offerPollSequenceRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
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

        // Resume an active booking if helper already has one assigned
        if (data.active_bookings && data.active_bookings.length > 0 && !activeBooking) {
          const firstActive = data.active_bookings[0];
          try {
            const fullBooking = await helperService.getBookingDetails(firstActive.booking_id);
            if (!isMountedRef.current || requestId !== dashboardRequestIdRef.current) {
              return;
            }
            setActiveBooking(fullBooking);
            if (fullBooking.status === 'STARTED') {
              setJobStage('active');
            } else {
              setJobStage('navigation');
            }
          } catch {
            // HelperWorkflowController may be disabled on backend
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
    void loadDashboard();
    return () => {
      dashboardRequestIdRef.current += 1;
    };
  }, [loadDashboard]);

  const sendCurrentLocation = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            void helperService
              .updateLocation({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy_meters: Math.min(10000, Math.max(1, pos.coords.accuracy || 25)),
                captured_at: new Date().toISOString(),
              })
              .catch(() => {});
          },
          () => {}
        );
      }
    } catch {
      // Geolocation optional
    }
  }, []);

  const handleToggleAvailability = async (nextOnline: boolean) => {
    if (isTogglingAvailability) return;
    setIsTogglingAvailability(true);

    try {
      const availability = await helperService.setAvailability(nextOnline);
      setDashboard((prev) => (prev ? { ...prev, availability } : prev));
      if (nextOnline) {
        setWorkflowsDisabled(false);
        void sendCurrentLocation();
      } else {
        offerPollEpochRef.current += 1;
        setCurrentOffer(null);
        setCountdownSeconds(0);
      }
    } catch (error) {
      platformAlert.show('Availability Error', parseApiError(error).userMessage);
    } finally {
      setIsTogglingAvailability(false);
    }
  };

  // Poll incoming job requests when helper is ONLINE
  useEffect(() => {
    if (!isOnline || activeBooking || workflowsDisabled) {
      return;
    }

    const pollOffers = async () => {
      if (offerPollInFlightIdRef.current !== 0) {
        return;
      }
      const pollId = ++offerPollSequenceRef.current;
      const requestEpoch = offerPollEpochRef.current;
      offerPollInFlightIdRef.current = pollId;
      try {
        const page = await helperService.getJobRequests(0, 5);
        if (!isMountedRef.current || requestEpoch !== offerPollEpochRef.current) {
          return;
        }
        const { offer, countdownSeconds: nextCountdown } = selectNextValidOffer(page.content);
        setCurrentOffer(offer);
        setCountdownSeconds(nextCountdown);
      } catch (error) {
        if (!isMountedRef.current || requestEpoch !== offerPollEpochRef.current) {
          return;
        }
        const parsed = parseApiError(error);
        if (parsed.status === 404) {
          // HelperWorkflowController is conditional on helper.workflows.enabled=true
          setWorkflowsDisabled(true);
        }
      } finally {
        if (offerPollInFlightIdRef.current === pollId) {
          offerPollInFlightIdRef.current = 0;
        }
      }
    };

    void pollOffers();
    const interval = setInterval(() => {
      void pollOffers();
    }, 6000);

    return () => {
      clearInterval(interval);
      offerPollEpochRef.current += 1;
      offerPollInFlightIdRef.current = 0;
    };
  }, [isOnline, activeBooking, workflowsDisabled]);

  // Countdown tick when offer is visible
  useEffect(() => {
    if (!currentOffer) return;

    const interval = setInterval(() => {
      setCountdownSeconds((seconds) => (seconds > 0 ? seconds - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentOffer]);

  const handleReject = async () => {
    if (!currentOffer || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      await helperService.rejectBooking(currentOffer.booking_id);
      offerPollEpochRef.current += 1;
      setCurrentOffer(null);
      setCountdownSeconds(0);
    } catch (error) {
      platformAlert.show('Reject Failed', parseApiError(error).userMessage);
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
      setActiveBooking(booking);
      setJobStage('navigation');
      void loadDashboard();
    } catch (error) {
      platformAlert.show('Accept Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingJobAction(false);
    }
  };

  const handleArrived = async () => {
    if (!activeBooking || isSubmittingJobAction) return;
    setIsSubmittingJobAction(true);
    try {
      if (activeBooking.status === 'ASSIGNED') {
        await helperService.markEnRoute(activeBooking.id);
      }
      const updated = await helperService.markArrived(activeBooking.id);
      setActiveBooking(updated);
      setJobStage('otp');
    } catch (error) {
      platformAlert.show('Status Update Failed', parseApiError(error).userMessage);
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
      throw new Error(parseApiError(error).userMessage);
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
      platformAlert.show('Cancel Failed', parseApiError(error).userMessage);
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
      platformAlert.show('Completion Failed', parseApiError(error).userMessage);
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
  const todayEarned = Number(dashboard?.today_earnings?.totalEarned ?? 0);
  const completedJobs = dashboard?.completed_jobs ?? 0;
  const activeCount = dashboard?.active_booking_count ?? 0;
  const rating = Number(profile?.rating_average ?? 0);
  const acceptanceRate = Math.round(Number(profile?.acceptance_rate ?? 0));
  const categoryNames = (profile?.categories || []).map((c) => c.name);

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
        {isOnline ? (
          <>
            <LocationPreview mode={activeBooking ? 'navigation' : 'online'} />

            <View style={[styles.content, styles.onlineContent]}>
              {!activeBooking && (
                <AvailabilityCard
                  availability={dashboard?.availability ?? null}
                  onToggle={(val) => void handleToggleAvailability(val)}
                />
              )}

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

                  <Pressable
                    onPress={() => void handleToggleAvailability(false)}
                    disabled={isTogglingAvailability}
                    style={styles.offlineButton}
                    accessibilityRole="button"
                  >
                    <Text style={styles.offlineButtonText}>
                      {isTogglingAvailability ? 'Updating...' : 'Go offline'}
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </>
        ) : (
          <View>
            <HelperHeader name={profile?.full_name || user?.name} />

            <View style={styles.content}>
              <AvailabilityCard
                availability={dashboard?.availability ?? null}
                onToggle={(val) => void handleToggleAvailability(val)}
              />

              <TodayStats
                earned={todayEarned}
                jobs={completedJobs}
                activeBookings={activeCount}
              />

              <HelperStanding
                rating={rating}
                acceptanceRate={acceptanceRate}
                jobsDone={completedJobs}
              />

              <ServicesOffered
                services={categoryNames.length > 0 ? categoryNames : ['No active categories']}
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

      {isOnline && activeBooking && jobStage === 'navigation' && (
        <View style={styles.navigationOverlay}>
          <JobNavigationSheet
            booking={activeBooking}
            onArrived={() => void handleArrived()}
            onCancel={() => void handleCancelJob()}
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
          onReportDispute={async (desc) => {
            if (activeBooking) {
              await helperService.raiseDispute(activeBooking.id, desc);
            }
          }}
        />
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
  offlineButton: {
    marginTop: SPACING.lg,
    minHeight: 52,
    width: '100%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineButtonText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  otpModal: {
    flex: 1,
    backgroundColor: '#F7F7F5',
  },
});
