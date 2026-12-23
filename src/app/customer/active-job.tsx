import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import AppButton from '../../components/common/AppButton';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  CustomerBookingDetail,
  CustomerJobSession,
  CustomerOvertimeResponse,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { styles } from '../../styles/customer/customerActiveJob.styles';
import AppDialogHost from '../../components/common/AppDialogHost';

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
  const [disputeText, setDisputeText] = useState('');
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);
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
    void loadJobState(false);
    if (!Number.isFinite(bookingId) || bookingId <= 0) return;

    const timer = setInterval(() => {
      void loadJobState(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [bookingId, loadJobState]);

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

  const handleSubmitDispute = async () => {
    if (!Number.isFinite(bookingId) || isSubmittingDispute) return;
    if (!disputeText.trim()) {
      platformAlert.warning('Description required', 'Please describe the issue.');
      return;
    }

    setIsSubmittingDispute(true);
    try {
      await customerBookingService.createDispute(bookingId, disputeText.trim());
      setDisputeModalVisible(false);
      setDisputeText('');
      platformAlert.success('Dispute Submitted', 'Our support team will review your report.');
    } catch (error) {
      platformAlert.error('Unable to Report', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingDispute(false);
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

  const startedAtText = session?.startedAt || booking?.startedAt;
  const elapsedMinutes = session?.elapsedMinutes ?? 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Job in progress</Text>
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

        <Pressable
          style={styles.reportButton}
          onPress={() => setDisputeModalVisible(true)}
          accessibilityRole="button"
        >
          <Text style={styles.reportText}>Report a problem</Text>
        </Pressable>
      </View>

      <Modal
        visible={disputeModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setDisputeModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={localStyles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={localStyles.modalSheet}>
            <Text style={localStyles.modalTitle}>Report a problem</Text>
            <TextInput
              style={localStyles.disputeInput}
              placeholder="Describe the issue with this booking..."
              multiline
              value={disputeText}
              onChangeText={setDisputeText}
              maxLength={2000}
            />
            <AppButton
              title="Submit report"
              onPress={() => void handleSubmitDispute()}
              loading={isSubmittingDispute}
              disabled={isSubmittingDispute}
              fullWidth
            />
            <Pressable
              onPress={() => setDisputeModalVisible(false)}
              style={localStyles.cancelLink}
            >
              <Text style={localStyles.cancelText}>Close</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
        <AppDialogHost />
      </Modal>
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  disputeInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    minHeight: 100,
    textAlignVertical: 'top',
    color: COLORS.text,
  },
  cancelLink: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
