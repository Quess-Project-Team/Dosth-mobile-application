import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { customerBookingService } from '../../services/customerBookingService';
import CustomerLiveTrackingMap from '../../components/customer/CustomerLiveTrackingMap';
import type {
  BookingTracking,
  CustomerBookingDetail,
  CustomerJobStartOtp,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { COLORS, SPACING } from '../../constants/theme';
import { styles } from '../../styles/customer/customerHelperOnWay.styles';

const STATUS_STEPS = ['Assigned', 'On the way', 'Arrived', 'Started'] as const;

export default function HelperOnWayScreen() {
  const { height } = useWindowDimensions();
  const { bookingId: rawId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = rawId ? Number(rawId) : NaN;

  const [booking, setBooking] = useState<CustomerBookingDetail | null>(null);
  const [tracking, setTracking] = useState<BookingTracking | null>(null);
  const [startOtp, setStartOtp] = useState<CustomerJobStartOtp | null>(null);
  const [otpNote, setOtpNote] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isLoadingOtp, setIsLoadingOtp] = useState(false);
  const hasNavigatedRef = useRef(false);
  const hasShownErrorRef = useRef(false);
  const otpRequestInFlightRef = useRef(false);
  const otpRequestedBookingRef = useRef<number | null>(null);
  const trackingPollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const mapHeight = Math.max(160, Math.min(height * 0.31, 300));

  const stopTrackingPolling = useCallback(() => {
    if (trackingPollTimerRef.current !== null) {
      clearInterval(trackingPollTimerRef.current);
      trackingPollTimerRef.current = null;
    }
  }, []);

  const loadTracking = useCallback(
    async (isBackgroundPoll = false) => {
      if (!Number.isFinite(bookingId) || bookingId <= 0) {
        setIsLoading(false);
        return;
      }

      if (hasNavigatedRef.current) return;

      try {
        const [detail, track] = await Promise.all([
          customerBookingService.getBookingDetails(bookingId),
          customerBookingService.getTracking(bookingId).catch(() => null),
        ]);

        hasShownErrorRef.current = false;
        setBooking(detail);
        setTracking(track);

        const hasArrived = detail.displayState === 'ARRIVED' || Boolean(detail.timeline?.arrivedAt);
        if (hasArrived && !startOtp && otpRequestedBookingRef.current !== detail.id && !otpRequestInFlightRef.current) {
          otpRequestInFlightRef.current = true;
          otpRequestedBookingRef.current = detail.id;
          setIsLoadingOtp(true);
          setOtpNote('');
          void customerBookingService.getStartCode(detail.id)
            .then(setStartOtp)
            .catch((error) => {
              otpRequestedBookingRef.current = null;
              setOtpNote(parseApiError(error).userMessage);
            })
            .finally(() => {
              otpRequestInFlightRef.current = false;
              setIsLoadingOtp(false);
            });
        }

        if (hasNavigatedRef.current) return;

        if (detail.status === 'STARTED') {
          hasNavigatedRef.current = true;
          stopTrackingPolling();
          releaseNavigationFocus();
          router.replace({
            pathname: '/customer/active-job',
            params: { bookingId: String(detail.id) },
          });
          return;
        }

        if (detail.status === 'COMPLETED' || detail.status === 'PAID') {
          hasNavigatedRef.current = true;
          stopTrackingPolling();
          releaseNavigationFocus();
          router.replace({
            pathname: '/customer/bill',
            params: { bookingId: String(detail.id) },
          });
          return;
        }

        if (detail.status === 'NO_HELPER') {
          hasNavigatedRef.current = true;
          stopTrackingPolling();
          releaseNavigationFocus();
          router.replace({
            pathname: '/customer/no-helper',
            params: {
              bookingId: String(detail.id),
              service: detail.categoryName,
              address: detail.addressText,
              estimatedHours: String(detail.estimatedHours),
              estimatedTotal: String(detail.estimateAmount),
            },
          });
          return;
        }

        if (detail.status === 'CANCELLED') {
          hasNavigatedRef.current = true;
          stopTrackingPolling();
          platformAlert.show(
            'Booking Cancelled',
            `Booking #${detail.id} has been cancelled.`
          );
          releaseNavigationFocus();
          router.replace('/customer/(tabs)/activity');
          return;
        }

      } catch (error) {
        if (!isBackgroundPoll && !hasShownErrorRef.current) {
          hasShownErrorRef.current = true;
          platformAlert.show('Tracking Error', parseApiError(error).userMessage);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [bookingId, startOtp, stopTrackingPolling]
  );

  useEffect(() => {
    void Promise.resolve().then(() => loadTracking(false));
    if (!Number.isFinite(bookingId) || bookingId <= 0) return;

    trackingPollTimerRef.current = setInterval(() => {
      void loadTracking(true);
    }, 5000);
    return () => stopTrackingPolling();
  }, [bookingId, loadTracking, stopTrackingPolling]);

  const handleCallHelper = async () => {
    if (!booking?.helperPhone) {
      platformAlert.show('Unavailable', 'Helper phone number is not available yet.');
      return;
    }
    const url = `tel:${booking.helperPhone}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      platformAlert.show('Call Helper', booking.helperPhone);
    }
  };

  const handleViewProfile = () => {
    const helperId = tracking?.helperId ?? booking?.helperId;
    if (!helperId) {
      platformAlert.show('Unavailable', 'Helper profile is not assigned yet.');
      return;
    }
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/helper-profile',
      params: { helperId: String(helperId) },
    });
  };

  const handleCancelBooking = () => {
    if (!Number.isFinite(bookingId) || isCancelling) return;

    platformAlert.confirm(
      'Cancel booking?',
      'Are you sure you want to cancel this booking?',
      () => {
        void (async () => {
          setIsCancelling(true);
          try {
            await customerBookingService.cancelBooking(bookingId, 'Cancelled by customer');
            releaseNavigationFocus();
            router.replace('/customer/(tabs)/activity');
          } catch (error) {
            platformAlert.show('Cannot Cancel', parseApiError(error).userMessage);
          } finally {
            setIsCancelling(false);
          }
        })();
      }
    );
  };

  const currentStatus = tracking?.status || booking?.displayState || booking?.status || 'ASSIGNED';
  const hasArrived = currentStatus === 'ARRIVED' || Boolean(booking?.timeline?.arrivedAt);
  const completedStepIndex = currentStatus === 'EN_ROUTE' ? 1 : hasArrived ? 2 : currentStatus === 'STARTED' ? 3 : 0;
  const helperName = tracking?.helperName || booking?.helperName || 'Assigned Helper';
  const initials = helperName
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'H';

  const codeDigits = startOtp?.code ? startOtp.code.split('') : [];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={localStyles.loadingText}>Loading helper tracking...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.screen}>
        <CustomerLiveTrackingMap
          height={mapHeight}
          customerLocation={booking && Number.isFinite(booking.latitude) && Number.isFinite(booking.longitude)
            ? { latitude: booking.latitude, longitude: booking.longitude }
            : null}
          helperLocation={tracking?.helperLatitude != null && tracking.helperLongitude != null
            && Number.isFinite(tracking.helperLatitude) && Number.isFinite(tracking.helperLongitude)
            ? { latitude: tracking.helperLatitude, longitude: tracking.helperLongitude }
            : null}
        />

        <View style={styles.bottomPanel}>
          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headingRow}>
              <Text style={styles.title}>
                {currentStatus === 'EN_ROUTE'
                  ? `${helperName} is on the way`
                  : `${helperName} assigned`}
              </Text>
              <View style={styles.etaBadge}>
                <Text style={styles.etaText}>{currentStatus}</Text>
              </View>
            </View>

            <View style={styles.statusTracker}>
              {STATUS_STEPS.map((step, index) => {
                const completed = index <= completedStepIndex;
                return (
                  <View key={step} style={styles.statusItem}>
                    <View
                      style={[
                        styles.statusBar,
                        completed && styles.statusBarActive,
                      ]}
                    />
                    <Text style={styles.statusLabel}>{step}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.helperCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>

              <View style={styles.helperInfo}>
                <Text style={styles.helperName}>{helperName}</Text>
                <View style={styles.helperMetaRow}>
                  <Text style={styles.helperMetaText}>
                    Booking #{bookingId} ·{' '}
                  </Text>
                  <Pressable onPress={handleViewProfile} accessibilityRole="button">
                    <Text style={styles.profileLink}>View profile</Text>
                  </Pressable>
                </View>
                {tracking?.lastLocationAt ? (
                  <Text style={styles.helperMetaText}>
                    Location updated {new Date(tracking.lastLocationAt).toLocaleTimeString()}
                  </Text>
                ) : <Text style={styles.helperMetaText}>Waiting for the Helper's first location update.</Text>}
              </View>
            </View>

            <View style={localStyles.routeUnavailable}>
              <Text style={localStyles.routeUnavailableText}>Road route, distance and ETA are not included in the Customer tracking response.</Text>
              <View style={localStyles.routeMetrics}>
                <Text style={localStyles.routeMetricText}>Distance unavailable</Text>
                <Text style={localStyles.routeMetricText}>ETA unavailable</Text>
              </View>
            </View>

            <View style={styles.otpCard}>
              <Text style={styles.otpTitle}>Job start verification code</Text>

              {codeDigits.length > 0 ? (
                <>
                  <View style={styles.otpRow}>
                    {codeDigits.map((digit, index) => (
                      <View key={index} style={styles.otpBox}>
                        <Text style={styles.otpDigit}>{digit}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.otpDescription}>
                    {startOtp?.message || 'Share this code with your helper upon arrival.'}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.otpDescription}>
                    {otpNote || (isLoadingOtp ? 'Your helper has arrived. Retrieving the service code…' : hasArrived ? 'Your helper has arrived. The service code will appear here shortly.' : 'The service code becomes available after your helper confirms arrival.')}
                  </Text>
                  {isLoadingOtp ? <ActivityIndicator color={COLORS.primary} /> : null}
                </>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.footerActionsRow}>
              <Pressable
                style={styles.callButton}
                onPress={() => void handleCallHelper()}
                accessibilityRole="button"
              >
                <Text style={styles.callButtonText}>Call helper</Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={handleCancelBooking}
                disabled={isCancelling}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>
                  {isCancelling ? 'Cancelling...' : 'Cancel booking'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  readyButton: {
    marginTop: SPACING.sm,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  readyButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  routeUnavailable: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: 12,
    backgroundColor: '#F2EEF8',
    gap: SPACING.sm,
  },
  routeUnavailableText: { color: COLORS.textSecondary, fontSize: 13 },
  routeMetrics: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.sm },
  routeMetricText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
});
