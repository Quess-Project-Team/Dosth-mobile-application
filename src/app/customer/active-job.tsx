import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import DisputeStatusBanner from '../../components/common/DisputeStatusBanner';
import ReportProblemModal from '../../components/common/ReportProblemModal';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  CustomerBookingDetail,
  CustomerJobSession,
  CustomerOvertimeResponse,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { COLORS, SPACING } from '../../constants/theme';
import { styles } from '../../styles/customer/customerActiveJob.styles';

function formatElapsed(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
}

export default function ActiveJobScreen() {
  const { bookingId: rawId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = rawId ? Number(rawId) : NaN;

  const [booking, setBooking] = useState<CustomerBookingDetail | null>(null);
  const [session, setSession] = useState<CustomerJobSession | null>(null);
  const [overtime, setOvertime] = useState<CustomerOvertimeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDecidingOvertime, setIsDecidingOvertime] = useState(false);

  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [disputeRefreshTrigger, setDisputeRefreshTrigger] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const hasNavigatedRef = useRef(false);
  const hasShownErrorRef = useRef(false);

  const loadJobState = useCallback(
    async (isBackgroundPoll = false) => {
      if (!Number.isFinite(bookingId) || bookingId <= 0) {
        setIsLoading(false);
        return;
      }

      if (hasNavigatedRef.current) return;

      try {
        const [detail, sess, ot] = await Promise.all([
          customerBookingService.getBookingDetails(bookingId),
          customerBookingService.getSession(bookingId).catch(() => null),
          customerBookingService.getPendingOvertime(bookingId).catch(() => null),
        ]);

        hasShownErrorRef.current = false;
        setBooking(detail);
        setSession(sess);
        setOvertime(ot);

        if (hasNavigatedRef.current) return;

        if (detail.status === 'COMPLETED' || detail.status === 'PAID') {
          hasNavigatedRef.current = true;
          releaseNavigationFocus();
          router.replace({
            pathname: '/customer/bill',
            params: { bookingId: String(detail.id) },
          });
          return;
        }

        if (detail.status === 'NO_HELPER') {
          hasNavigatedRef.current = true;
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
          platformAlert.warning(
            'Booking Cancelled',
            `Booking #${detail.id} has been cancelled.`
          );
          releaseNavigationFocus();
          router.replace('/customer/(tabs)/activity');
        }
      } catch (error) {
        if (!isBackgroundPoll && !hasShownErrorRef.current) {
          hasShownErrorRef.current = true;
          platformAlert.error('Job Error', parseApiError(error).userMessage);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [bookingId]
  );

  useEffect(() => {
    const run = async () => {
      await loadJobState(false);
    };
    void run();

    if (!Number.isFinite(bookingId) || bookingId <= 0) return;

    const timer = setInterval(() => {
      void loadJobState(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [bookingId, loadJobState]);

  const isJobEnded =
    booking?.status === 'COMPLETED' ||
    booking?.status === 'PAID' ||
    booking?.status === 'CANCELLED' ||
    booking?.status === 'NO_HELPER';

  useEffect(() => {
    if (!Number.isFinite(bookingId) || bookingId <= 0 || isJobEnded) {
      return;
    }

    const tick = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(tick);
  }, [bookingId, isJobEnded]);

  const handleOvertimeDecision = async (approve: boolean) => {
    if (!Number.isFinite(bookingId) || isDecidingOvertime) return;

    setIsDecidingOvertime(true);
    try {
      if (approve) {
        await customerBookingService.approveOvertime(bookingId);
        platformAlert.success('Approved', 'Overtime request approved.');
      } else {
        await customerBookingService.declineOvertime(bookingId);
        platformAlert.warning('Declined', 'Overtime request declined.');
      }
      await loadJobState(false);
    } catch (error) {
      platformAlert.error('Action Failed', parseApiError(error).userMessage);
    } finally {
      setIsDecidingOvertime(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={localStyles.stateText}>Loading active job...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const helperName = booking?.helperName || 'Helper';
  const initials = helperName
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'H';

  const isCurrentBooking = booking?.id === bookingId;
  const sessionRecord = isCurrentBooking
    ? (session as
        | (CustomerJobSession & {
            started_at?: string | null;
            elapsed_minutes?: number | null;
          })
        | null)
    : null;
  const bookingRecord = isCurrentBooking
    ? (booking as
        | (CustomerBookingDetail & {
            started_at?: string | null;
          })
        | null)
    : null;

  const startedAtText =
    sessionRecord?.startedAt ||
    sessionRecord?.started_at ||
    bookingRecord?.startedAt ||
    bookingRecord?.started_at ||
    null;

  const startedAtMs = startedAtText ? Date.parse(startedAtText) : NaN;
  const backendElapsedRaw =
    sessionRecord?.elapsedMinutes ?? sessionRecord?.elapsed_minutes ?? 0;
  const backendElapsedMinutes = Number.isFinite(backendElapsedRaw)
    ? Math.max(0, Math.floor(backendElapsedRaw))
    : 0;

  const elapsedMinutes = Number.isFinite(startedAtMs)
    ? Math.max(0, Math.floor((nowMs - startedAtMs) / 60000))
    : backendElapsedMinutes;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => {
                releaseNavigationFocus();
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/customer/(tabs)/activity');
                }
              }}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={20} color="#151629" />
            </Pressable>
            <Text style={styles.pageTitle}>Service in progress</Text>
          </View>
          <View style={styles.startedBadge}>
            <Text style={styles.startedBadgeText}>
              {startedAtText
                ? `Started ${new Date(startedAtText).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : booking?.status || 'ACTIVE'}
            </Text>
          </View>
        </View>

        <View style={styles.heroBanner} accessible={false}>
          <View style={styles.heroAccentTopRight} />
          <View style={styles.heroAccentBottomLeft} />
          <View style={styles.heroIllustrationGroup}>
            <View style={styles.heroClipboard}>
              <Ionicons name="clipboard-outline" size={30} color="#FFFFFF" />
            </View>
            <View style={styles.heroClock}>
              <Ionicons name="time" size={44} color="#151629" />
            </View>
            <View style={styles.heroCheckBadge}>
              <Ionicons name="checkmark" size={14} color="#FFFFFF" />
            </View>
          </View>
        </View>

        <View style={styles.progressRow}>
          {[0, 1, 2, 3].map((stepIndex) => {
            const activeCount =
              booking?.status === 'COMPLETED' || booking?.status === 'PAID'
                ? 4
                : booking?.status === 'STARTED'
                  ? 3
                  : 2;
            const isCompleted = stepIndex < activeCount;
            return (
              <View
                key={stepIndex}
                style={[
                  styles.progressSegment,
                  isCompleted && styles.progressSegmentActive,
                ]}
              />
            );
          })}
        </View>

        <View style={styles.serviceInfoHeader}>
          <Text style={styles.workHeading}>Work in progress</Text>
          {booking?.categoryName ? (
            <Text style={styles.workSubheading}>{booking.categoryName}</Text>
          ) : null}
        </View>

        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>Elapsed time</Text>
          <Text style={styles.timerValue}>{formatElapsed(elapsedMinutes)}</Text>
          <Text style={styles.timerDescription}>
            Live session synced with MyDosth backend.
          </Text>
        </View>

        <View style={styles.billingCard}>
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Estimated hours</Text>
            <Text style={styles.billingValue}>{booking?.estimatedHours ?? 0} hr</Text>
          </View>
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Hourly rate</Text>
            <Text style={styles.billingValue}>₹{booking?.hourlyRate ?? 0}/hr</Text>
          </View>
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Estimated amount</Text>
            <Text style={styles.billingValue}>₹{booking?.estimateAmount ?? 0}</Text>
          </View>
        </View>

        {overtime && overtime.status === 'PENDING' ? (
          <View style={styles.overtimeCard}>
            <Text style={styles.overtimeTitle}>
              {helperName} requests {overtime.additionalMinutes} more minutes
            </Text>
            <Text style={styles.overtimeDescription}>
              Approve to extend the active job duration.
            </Text>

            <View style={styles.actionRow}>
              <Pressable
                style={styles.approveButton}
                onPress={() => void handleOvertimeDecision(true)}
                disabled={isDecidingOvertime}
                accessibilityRole="button"
              >
                <Text style={styles.approveText}>Approve</Text>
              </Pressable>

              <Pressable
                style={styles.declineButton}
                onPress={() => void handleOvertimeDecision(false)}
                disabled={isDecidingOvertime}
                accessibilityRole="button"
              >
                <Text style={styles.declineText}>Decline</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.overtimeCard}>
            <Text style={styles.overtimeTitle}>Overtime requests</Text>
            <Text style={styles.overtimeDescription}>
              {overtime?.status && overtime.status !== 'NO_PENDING_REQUEST'
                ? `Latest request status: ${overtime.status}`
                : 'No pending overtime requests from your helper.'}
            </Text>
          </View>
        )}

        <View style={styles.helperCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.helperDetails}>
            <Text style={styles.helperName}>{helperName}</Text>
            <Text style={styles.helperSubtitle}>
              {booking?.categoryName || 'Service'} · {booking?.addressText || ''}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.previewButton}
          onPress={() => void loadJobState(false)}
          accessibilityRole="button"
        >
          <Text style={styles.previewButtonText}>Refresh job status</Text>
        </Pressable>

        <DisputeStatusBanner
          bookingId={bookingId}
          fetchDisputes={customerBookingService.getDisputes}
          refreshTrigger={disputeRefreshTrigger}
          isActiveJob
        />

        <Pressable
          style={styles.reportButton}
          onPress={() => setDisputeModalVisible(true)}
          accessibilityRole="button"
        >
          <Text style={styles.reportText}>Report a problem</Text>
        </Pressable>
      </View>

      <ReportProblemModal
        visible={disputeModalVisible}
        bookingId={bookingId}
        onClose={() => setDisputeModalVisible(false)}
        onSubmit={async ({ category, description }) => {
          await customerBookingService.createDispute(
            bookingId,
            description,
            category
          );
        }}
        onSubmitted={() => {
          setDisputeRefreshTrigger((prev) => prev + 1);
        }}
      />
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
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
