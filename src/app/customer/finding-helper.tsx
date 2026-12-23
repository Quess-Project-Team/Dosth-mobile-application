import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { customerBookingService } from '../../services/customerBookingService';
import type { CustomerBookingDetail } from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { styles } from '../../styles/customer/customerFindingHelper.styles';
import { COLORS } from '../../constants/theme';

type BookingParams = {
  bookingId?: string;
  service?: string;
  bookingType?: string;
  address?: string;
  estimatedHours?: string;
  estimatedTotal?: string;
  assignmentMode?: 'DIRECT' | 'AUTOMATIC';
  selectedHelperName?: string;
};

export default function FindingHelperScreen() {
  const { width, height } = useWindowDimensions();
  const params = useLocalSearchParams<BookingParams>();
  const bookingId = params.bookingId ? Number(params.bookingId) : NaN;
  const isDirectBooking = params.assignmentMode === 'DIRECT';
  const selectedHelperName = params.selectedHelperName?.trim() || undefined;

  const [booking, setBooking] = useState<CustomerBookingDetail | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const hasNavigatedRef = useRef(false);
  const requestInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const ringSize = Math.min(
    Math.max(width - 48, 180),
    310,
    Math.max(height * 0.45, 180)
  );

  const checkStatus = useCallback(
    async (manual = false) => {
      console.log('[FindingHelper] Checking booking status:', bookingId);
      if (
        !Number.isFinite(bookingId) ||
        bookingId <= 0 ||
        hasNavigatedRef.current
      ) {
        return;
      }

      // Prevent concurrent polling and manual refresh requests.
      if (requestInFlightRef.current) {
        return;
      }

      requestInFlightRef.current = true;

      try {
        const latest =
          await customerBookingService.getBookingDetails(bookingId);

        if (!mountedRef.current) return;

        setBooking(latest);

        if (hasNavigatedRef.current) return;

        if (latest.status === 'ASSIGNED' || latest.status === 'EN_ROUTE') {
          hasNavigatedRef.current = true;
          releaseNavigationFocus();

          router.replace({
            pathname: '/customer/helper-on-way',
            params: { bookingId: String(latest.id) },
          });
        } else if (latest.status === 'STARTED') {
          hasNavigatedRef.current = true;
          releaseNavigationFocus();

          router.replace({
            pathname: '/customer/active-job',
            params: { bookingId: String(latest.id) },
          });
        } else if (
          latest.status === 'COMPLETED' ||
          latest.status === 'PAID'
        ) {
          hasNavigatedRef.current = true;
          releaseNavigationFocus();

          router.replace({
            pathname: '/customer/bill',
            params: { bookingId: String(latest.id) },
          });
        } else if (latest.status === 'NO_HELPER') {
          hasNavigatedRef.current = true;
          releaseNavigationFocus();

          router.replace({
            pathname: '/customer/no-helper',
            params: {
              bookingId: String(latest.id),
              service: latest.categoryName,
              address: latest.addressText,
              estimatedHours: String(latest.estimatedHours),
              estimatedTotal: String(latest.estimateAmount),
              ...(isDirectBooking
                ? {
                    assignmentMode: 'DIRECT',
                    ...(selectedHelperName ? { selectedHelperName } : {}),
                  }
                : {}),
            },
          });
        } else if (latest.status === 'CANCELLED') {
          hasNavigatedRef.current = true;

          platformAlert.warning(
            'Booking Cancelled',
            `Booking #${latest.id} has been cancelled.`
          );

          releaseNavigationFocus();
          router.replace('/customer/(tabs)/activity');
        }
      } catch (error) {
        // Automatic polling stays silent for transient errors.
        // Manual refresh provides visible feedback.
        if (manual && mountedRef.current) {
          platformAlert.error(
            'Refresh Failed',
            parseApiError(error).userMessage
          );
        }
      } finally {
        requestInFlightRef.current = false;
      }
    },
    [bookingId, isDirectBooking, selectedHelperName]
  );

  const handleManualRefresh = useCallback(async () => {
    if (
      !Number.isFinite(bookingId) ||
      bookingId <= 0 ||
      hasNavigatedRef.current ||
      requestInFlightRef.current
    ) {
      return;
    }

    if (mountedRef.current) {
      setIsRefreshing(true);
    }

    try {
      await checkStatus(true);
    } finally {
      if (mountedRef.current) {
        setIsRefreshing(false);
      }
    }
  }, [bookingId, checkStatus]);

  useEffect(() => {
    mountedRef.current = true;

    if (!Number.isFinite(bookingId) || bookingId <= 0) {
      return () => {
        mountedRef.current = false;
      };
    }

    const pollStatus = async () => {
      await checkStatus(false);
    };

    void pollStatus();

    const timer = setInterval(() => {
      void checkStatus(false);
    }, 5000);

    return () => {
      mountedRef.current = false;
      clearInterval(timer);
    };
  }, [bookingId, checkStatus]);

  const handleCancel = () => {
    if (isCancelling) return;

    platformAlert.confirm(
      'Cancel booking?',
      'Do you want to cancel this booking request?',
      () => {
        void (async () => {
          if (Number.isFinite(bookingId) && bookingId > 0) {
            setIsCancelling(true);

            try {
              await customerBookingService.cancelBooking(
                bookingId,
                'Cancelled by customer while searching'
              );

              releaseNavigationFocus();
              router.replace('/customer/(tabs)/activity');
            } catch (error) {
              platformAlert.error(
                'Cancel Failed',
                parseApiError(error).userMessage
              );
            } finally {
              setIsCancelling(false);
            }
          } else {
            releaseNavigationFocus();
            router.replace('/customer/booking');
          }
        })();
      },
      { confirmLabel: 'Cancel booking', cancelLabel: 'Keep booking' }
    );
  };

  const serviceName = booking?.categoryName || params.service || 'Service';

  const bookingTime =
    (booking?.bookingType || params.bookingType) === 'SCHEDULED'
      ? 'Scheduled'
      : 'Now';

  const hours =
    booking?.estimatedHours ?? Number(params.estimatedHours || 2);

  const total =
    booking?.estimateAmount ?? Number(params.estimatedTotal || 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.screen}>
        <View style={styles.mapArea}>
          {Array.from({ length: 8 }).map((_, index) => (
            <View
              key={`vertical-${index}`}
              style={[
                styles.verticalGridLine,
                { left: `${((index + 1) / 9) * 100}%` as `${number}%` },
              ]}
            />
          ))}

          {Array.from({ length: 11 }).map((_, index) => (
            <View
              key={`horizontal-${index}`}
              style={[
                styles.horizontalGridLine,
                { top: `${((index + 1) / 12) * 100}%` as `${number}%` },
              ]}
            />
          ))}

          <View
            style={[
              styles.outerRing,
              {
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
              },
            ]}
          >
            <View style={styles.helperDotOne} />
            <View style={styles.helperDotTwo} />
            <View style={styles.helperDotThree} />

            <View
              style={[
                styles.middleRing,
                {
                  width: ringSize * 0.67,
                  height: ringSize * 0.67,
                  borderRadius: ringSize * 0.335,
                },
              ]}
            >
              <View
                style={[
                  styles.innerRing,
                  {
                    width: ringSize * 0.335,
                    height: ringSize * 0.335,
                    borderRadius: ringSize * 0.1675,
                  },
                ]}
              >
                <View style={styles.centerPinOuter}>
                  <View style={styles.centerPin} />
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.bottomPanel}>
          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>Finding a helper near you</Text>

            <Text style={styles.description}>
              {Number.isFinite(bookingId)
                ? isDirectBooking
                  ? `Waiting for ${selectedHelperName || 'your selected helper'} to respond to Booking #${bookingId} (${booking?.status || 'SEARCHING'}).`
                  : `Booking #${bookingId} is searching for an available helper (${booking?.status || 'SEARCHING'}).`
                : 'No active booking ID provided.'}
            </Text>

            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>

            <View style={styles.searchInfoRow}>
              <Text style={styles.searchInfoText}>
                Status: {booking?.status || 'SEARCHING'}
              </Text>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>

            <View style={styles.bookingCard}>
              <Text style={styles.bookingTitle}>
                {serviceName} · {bookingTime}
              </Text>

              <Text style={styles.bookingSubtitle}>
                {hours} hr estimated · ₹{total}
              </Text>
            </View>

            <Pressable
              style={[
                styles.demoOutcomeButton,
                isRefreshing && { opacity: 0.7 },
              ]}
              onPress={() => {
                console.log('Manual refresh pressed');
                void handleManualRefresh();
              }}
              accessibilityRole="button"
              accessibilityLabel="Refresh booking status"
              accessibilityState={{ busy: isRefreshing }}
            >
              {isRefreshing ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <ActivityIndicator
                    size="small"
                    color={COLORS.primary}
                  />
                  <Text style={styles.demoOutcomeText}>
                    Refreshing status...
                  </Text>
                </View>
              ) : (
                <Text style={styles.demoOutcomeText}>
                  Refresh status now
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={isCancelling}
              accessibilityRole="button"
            >
              <Text style={styles.cancelButtonText}>
                {isCancelling ? 'Cancelling...' : 'Cancel request'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}