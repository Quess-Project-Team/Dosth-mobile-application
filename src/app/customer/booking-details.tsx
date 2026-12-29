import React, { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../components/common/AppButton';
import DisputeStatusBanner from '../../components/common/DisputeStatusBanner';
import ReportProblemModal from '../../components/common/ReportProblemModal';
import { DynamicPriceBreakdown } from '../../components/customer/booking/DynamicPriceBreakdown';
import { customerBookingService } from '../../services/customerBookingService';
import type { CustomerBookingDetail } from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { resolveHistoricalPricing } from '../../utils/historicalPricing';
import { isBookingRebookable } from '../../utils/rebookEligibility';
import { useFocusedPoll } from '../../hooks/useFocusedPoll';
import ScheduledProgressCard from '../../components/customer/booking/ScheduledProgressCard';
import type { ScheduledFulfilment } from '../../types/scheduled';
import RebookHelperModal from '../../components/customer/booking/RebookHelperModal';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

function getStatusColors(status: string) {
  switch (status) {
    case 'COMPLETED':
    case 'PAID':
      return { background: '#DCFCE7', text: '#166534' };
    case 'CANCELLED':
    case 'NO_HELPER':
      return { background: '#FEE2E2', text: '#991B1B' };
    case 'DISPUTED':
      return { background: '#F3E8FF', text: '#6B21A8' };
    default:
      return { background: '#FEF3C7', text: '#92400E' };
  }
}

function formatDate(value?: string | null): string {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function formatStatus(status: string): string {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

export default function BookingDetailsScreen() {
  const {
    bookingId: rawId,
    assignmentMode,
    selectedHelperName,
  } = useLocalSearchParams<{
    bookingId?: string;
    assignmentMode?: string;
    selectedHelperName?: string;
  }>();
  const bookingId = rawId ? Number(rawId) : NaN;

  const [retryCount, setRetryCount] = useState(0);
  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [disputeRefreshTrigger, setDisputeRefreshTrigger] = useState(0);

  const [bookingResult, setBookingResult] = useState<{
    bookingId: number;
    retryCount: number;
    booking: CustomerBookingDetail | null;
    errorMessage: string;
  } | null>(null);

  const isValidBookingId =
    Number.isSafeInteger(bookingId) && bookingId > 0;

  const currentResult =
    bookingResult?.bookingId === bookingId &&
      bookingResult.retryCount === retryCount
      ? bookingResult
      : null;

  const booking = currentResult?.booking ?? null;

  const isLoading =
    isValidBookingId && currentResult === null;
  const [rebookModalVisible, setRebookModalVisible] = useState(false);

  const errorMessage = !isValidBookingId
    ? 'Invalid booking ID.'
    : currentResult?.errorMessage ?? '';

  useEffect(() => {
    if (!isValidBookingId) {
      return;
    }

    let cancelled = false;

    const fetchBooking = async () => {
      try {
        const data =
          await customerBookingService.getBookingDetails(bookingId);

        if (!cancelled) {
          setBookingResult({
            bookingId,
            retryCount,
            booking: data,
            errorMessage: '',
          });
        }
      } catch (error) {
        if (!cancelled) {
          setBookingResult({
            bookingId,
            retryCount,
            booking: null,
            errorMessage: parseApiError(error).userMessage,
          });
        }
      }
    };

    void fetchBooking();

    return () => {
      cancelled = true;
    };
  }, [bookingId, retryCount, isValidBookingId]);

  const [progressStatus, setProgressStatus] = useState<string | null>(null);
  const handleProgress = useCallback(
    (progress: ScheduledFulfilment) => setProgressStatus(progress.status),
    []
  );

  // Updates the details in place, without the full-screen spinner.
  const refreshQuietly = useCallback(() => {
    void customerBookingService
      .getBookingDetails(bookingId)
      .then((data) =>
        setBookingResult((previous) =>
          previous?.bookingId === data.id ? { ...previous, booking: data } : previous
        )
      )
      .catch(() => {});
  }, [bookingId]);

  // A helper's answer can change a scheduled booking while this screen is open.
  const isAwaitingChange =
    booking?.bookingType === 'SCHEDULED' &&
    (booking.status === 'SEARCHING' || booking.status === 'ASSIGNED');
  const pollBooking = useCallback(() => {
    if (isAwaitingChange) refreshQuietly();
  }, [isAwaitingChange, refreshQuietly]);
  useFocusedPoll(pollBooking, 20000);

  const chooseHelperAgain = () => {
    const taskId = booking?.dynamicPricing?.bookingDraft?.taskId;
    if (booking && taskId) {
      router.push({
        pathname: '/customer/service-details',
        params: { categoryId: String(booking.categoryId), taskId: String(taskId) },
      });
    } else {
      router.replace('/customer/(tabs)');
    }
  };

  const loadBooking = () => {
    setRetryCount((previous) => previous + 1);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/(tabs)/activity');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={localStyles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={localStyles.stateText}>Loading booking details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage || !booking) {
    return (
      <SafeAreaView style={localStyles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={localStyles.center}>
          <Text style={localStyles.errorText}>
            {errorMessage || 'Booking details unavailable.'}
          </Text>
          <AppButton title="Retry" onPress={loadBooking} />
          <Pressable onPress={handleBack} style={localStyles.backLink}>
            <Text style={localStyles.backText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const badge = getStatusColors(booking.status);
  const historicalPricing = resolveHistoricalPricing(
    booking.dynamicPricing
  );

  return (
    <SafeAreaView style={localStyles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={localStyles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={handleBack} style={localStyles.backButton}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          <Text style={localStyles.backText}>Back to Activity</Text>
        </Pressable>

        <View style={localStyles.header}>
          <Text style={localStyles.title}>Booking Details</Text>
          <Text style={localStyles.bookingNumber}>Booking #{booking.id}</Text>
        </View>

        <View style={localStyles.statusRow}>
          <Text style={localStyles.statusLabel}>Booking status</Text>
          <View style={[localStyles.statusBadge, { backgroundColor: badge.background }]}>
            <Text style={[localStyles.statusText, { color: badge.text }]}>
              {formatStatus(booking.status)}
            </Text>
          </View>
        </View>

        {booking.bookingType === 'SCHEDULED' && booking.status !== 'NO_HELPER' && (
          <ScheduledProgressCard
            key={booking.id}
            waitingLabel={
              assignmentMode === 'DIRECT'
                ? `Waiting for ${selectedHelperName || 'your helper'} to accept`
                : undefined
            }
            bookingId={booking.id}
            onChanged={refreshQuietly}
            onProgress={handleProgress}
          />
        )}

        <View style={localStyles.card}>
          <Text style={localStyles.sectionTitle}>Service information</Text>

          <DetailRow label="Service" value={booking.categoryName} />
          <DetailRow label="Booking type" value={booking.bookingType} />
          <DetailRow
            label="Helper"
            value={
              progressStatus === 'REPLACEMENT_IN_PROGRESS'
                ? 'Being arranged'
                : booking.helperName || 'Not assigned'
            }
          />
          <DetailRow label="Estimated duration" value={`${booking.estimatedHours} hour(s)`} />
        </View>

        <View style={localStyles.card}>
          <Text style={localStyles.sectionTitle}>Schedule & location</Text>

          <DetailRow label="Booked on" value={formatDate(booking.createdAt)} />
          <DetailRow label="Scheduled for" value={formatDate(booking.scheduledAt)} />
          <DetailRow label="Started at" value={formatDate(booking.startedAt)} />
          <DetailRow label="Ended at" value={formatDate(booking.endedAt)} />

          <View style={localStyles.addressContainer}>
            <Text style={localStyles.detailLabel}>Service address</Text>
            <Text style={localStyles.addressValue}>
              {booking.addressText || 'Address unavailable'}
            </Text>
          </View>
        </View>

        {historicalPricing.status === 'VALID' ? (
          <DynamicPriceBreakdown
            breakdown={historicalPricing.breakdown}
          />
        ) : historicalPricing.status === 'INVALID' ? (
          <View style={localStyles.card}>
            <Text style={localStyles.sectionTitle}>
              Booking pricing
            </Text>
            <Text style={localStyles.detailLabel}>
              Historical pricing is currently unavailable.
            </Text>
          </View>
        ) : (
          <View style={localStyles.card}>
            <Text style={localStyles.sectionTitle}>
              Estimate
            </Text>

            <DetailRow
              label="Hourly rate"
              value={`₹${booking.hourlyRate}`}
            />

            <DetailRow
              label="Estimated amount"
              value={`₹${booking.estimateAmount}`}
              emphasized
            />
          </View>
        )}

        {booking.status === 'CANCELLED' && (
          <View style={localStyles.notice}>
            <Ionicons name="information-circle-outline" size={20} color="#991B1B" />
            <Text style={localStyles.noticeText}>
              This booking was cancelled. The information above is retained for your
              booking history.
            </Text>
          </View>
        )}

        {booking.status === 'NO_HELPER' && (
          <View style={localStyles.notice}>
            <Ionicons name="information-circle-outline" size={20} color="#92400E" />
            <Text style={[localStyles.noticeText, { color: '#92400E' }]}>
              {booking.bookingType === 'SCHEDULED'
                ? 'No helper is assigned. If you picked a specific helper, they declined, did not answer or can no longer attend. No one else is assigned automatically.'
                : 'No helper was assigned to this booking.'}
            </Text>
          </View>
        )}

        {booking.status === 'NO_HELPER' && booking.bookingType === 'SCHEDULED' && (
          <AppButton title="Book Again" onPress={chooseHelperAgain} fullWidth />
        )}

        {booking.status === 'DISPUTED' && (
          <View style={localStyles.notice}>
            <Ionicons name="information-circle-outline" size={20} color="#6B21A8" />
            <Text style={[localStyles.noticeText, { color: '#6B21A8' }]}>
              This booking has a dispute associated with it.
            </Text>
          </View>
        )}

        <DisputeStatusBanner
          bookingId={booking.id}
          fetchDisputes={customerBookingService.getDisputes}
          refreshTrigger={disputeRefreshTrigger}
          isActiveJob={booking.status === 'STARTED'}
        />

        {isBookingRebookable(booking.status, booking.helperId) && (
          <AppButton
            title="Rebook Helper"
            variant="primary"
            onPress={() => setRebookModalVisible(true)}
            fullWidth
          />
        )}

        {(booking.status === 'STARTED' ||
          booking.status === 'COMPLETED' ||
          booking.status === 'PAID' ||
          booking.status === 'DISPUTED' ||
          booking.status === 'CANCELLED') && (
          <AppButton
            title="Report a Problem"
            variant="outline"
            onPress={() => setDisputeModalVisible(true)}
            fullWidth
          />
        )}
      </ScrollView>

      <ReportProblemModal
        visible={disputeModalVisible}
        bookingId={booking.id}
        onClose={() => setDisputeModalVisible(false)}
        onSubmit={async ({ category, description }) => {
          await customerBookingService.createDispute(
            booking.id,
            description,
            category
          );
        }}
        onSubmitted={() => {
          setDisputeRefreshTrigger((prev) => prev + 1);
        }}
      />

      <RebookHelperModal
        visible={rebookModalVisible}
        helperId={booking.helperId ?? null}
        helperName={booking.helperName ?? null}
        initialCategoryId={booking.categoryId ?? null}
        onClose={() => setRebookModalVisible(false)}
      />
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <View style={localStyles.detailRow}>
      <Text style={localStyles.detailLabel}>{label}</Text>
      <Text
        style={[
          localStyles.detailValue,
          emphasized && localStyles.emphasizedValue,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const localStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  errorText: {
    color: COLORS.error,
    textAlign: 'center',
    fontSize: 14,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  backLink: {
    padding: SPACING.sm,
  },
  backText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  header: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  bookingNumber: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  statusLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  detailLabel: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  emphasizedValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  addressContainer: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addressValue: {
    marginTop: SPACING.xs,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.text,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FEF2F2',
    marginTop: SPACING.sm,
  },
  noticeText: {
    flex: 1,
    color: '#991B1B',
    fontSize: 13,
    lineHeight: 19,
  },
});