import React, { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import AppButton from '../../components/common/AppButton';
import { paymentService } from '../../services/paymentService';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  BookingBill,
  CustomerBookingDetail,
  PaymentOrderResponse,
  PaymentStatusResponse,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { styles } from '../../styles/customer/customerBill.styles';
import AppDialogHost from '../../components/common/AppDialogHost';

type PaymentMethod = 'UPI' | 'Card' | 'Netbanking';
const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Card', 'Netbanking'];

export default function BillScreen() {
  const { bookingId: rawId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = rawId ? Number(rawId) : NaN;

  const [bill, setBill] = useState<BookingBill | null>(null);
  const [booking, setBooking] = useState<CustomerBookingDetail | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<PaymentOrderResponse | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusResponse | null>(null);

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('UPI');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [disputeText, setDisputeText] = useState('');
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);

  const loadBill = useCallback(async () => {
    if (!Number.isFinite(bookingId) || bookingId <= 0) {
      setErrorMessage('Invalid booking ID.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const [billData, bookingData] = await Promise.all([
        paymentService.getBookingBill(bookingId),
        customerBookingService.getBookingDetails(bookingId),
      ]);
      setBill(billData);
      setBooking(bookingData);
    } catch (error) {
      setErrorMessage(parseApiError(error).userMessage);
    } finally {
      setIsLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void loadBill();
  }, [loadBill]);

  const handlePayment = async () => {
    if (!Number.isFinite(bookingId) || isCreatingOrder) return;

    setIsCreatingOrder(true);
    try {
      const order = await paymentService.createPaymentOrder(bookingId);
      setPaymentOrder(order);
      platformAlert.show(
        'Payment Order Created',
        `Order ${order.orderId} (${order.provider}) created for ₹${order.amount}. ` +
          'Complete checkout with the payment gateway and verify status below.'
      );
    } catch (error) {
      platformAlert.error('Payment Error', parseApiError(error).userMessage);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!paymentOrder || isVerifying) return;

    setIsVerifying(true);
    try {
      const verified = await paymentService.verifyPayment({
        paymentId: paymentOrder.paymentId,
        orderId: paymentOrder.orderId,
      });
      setPaymentStatus(verified);

      if (verified.status === 'SUCCESS' || verified.bookingStatus === 'PAID') {
        platformAlert.success('Payment Confirmed', 'Your booking has been marked PAID.');
        await loadBill();
      } else {
        platformAlert.show(
          'Payment Pending',
          `Current gateway payment status: ${verified.status}. Awaiting gateway webhook confirmation.`
        );
      }
    } catch (error) {
      platformAlert.error('Verification Failed', parseApiError(error).userMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmitDispute = async () => {
    if (!Number.isFinite(bookingId) || isSubmittingDispute) return;
    if (!disputeText.trim()) {
      platformAlert.warning('Description required', 'Please explain the issue with this bill.');
      return;
    }

    setIsSubmittingDispute(true);
    try {
      await customerBookingService.createDispute(bookingId, disputeText.trim());
      setDisputeModalVisible(false);
      setDisputeText('');
      platformAlert.success('Dispute Raised', 'Your billing dispute has been submitted.');
    } catch (error) {
      platformAlert.error('Dispute Failed', parseApiError(error).userMessage);
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const handleGoToRating = () => {
    if (!bill) return;
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/rating',
      params: {
        bookingId: String(bill.bookingId),
        amount: String(bill.totalAmount),
        helperName: booking?.helperName || 'Helper',
      },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={localStyles.stateText}>Loading bill...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage || !bill) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <Text style={localStyles.errorText}>{errorMessage || 'Bill unavailable.'}</Text>
          <AppButton title="Retry" onPress={() => void loadBill()} />
        </View>
      </SafeAreaView>
    );
  }

  const hours = Math.floor(bill.billableMinutes / 60);
  const minutes = bill.billableMinutes % 60;
  const timeWorked = minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
  const isPaid = booking?.status === 'PAID' || paymentStatus?.status === 'SUCCESS';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Your bill</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {isPaid ? 'Paid' : booking?.status || 'Completed'}
            </Text>
          </View>
        </View>

        <View style={styles.billCard}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Actual minutes</Text>
            <Text style={styles.billValue}>{bill.actualMinutes} min</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Billable time</Text>
            <Text style={styles.billValue}>
              {timeWorked} ({bill.billableMinutes} min)
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Rate</Text>
            <Text style={styles.billValue}>₹{bill.hourlyRate} / hour</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>₹{bill.subtotal}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>₹{bill.totalAmount}</Text>
          </View>

          <Text style={styles.billNote}>
            Billing state: {bill.billingState || 'RECORDED'} · Basis: {bill.durationBasis || 'ACTUAL'}
          </Text>
        </View>

        {paymentOrder && (
          <View style={localStyles.orderCard}>
            <Text style={localStyles.orderTitle}>Payment Order</Text>
            <Text style={localStyles.orderText}>Order ID: {paymentOrder.orderId}</Text>
            <Text style={localStyles.orderText}>
              Provider: {paymentOrder.provider} · Status: {paymentStatus?.status || paymentOrder.status}
            </Text>
            <Pressable
              style={localStyles.verifyButton}
              onPress={() => void handleVerifyPayment()}
              disabled={isVerifying}
            >
              <Text style={localStyles.verifyButtonText}>
                {isVerifying ? 'Checking status...' : 'Verify payment status'}
              </Text>
            </Pressable>
          </View>
        )}

        {!isPaid && (
          <>
            <Text style={styles.sectionTitle}>Pay with</Text>
            <View style={styles.paymentOptions}>
              {PAYMENT_METHODS.map((method) => {
                const isSelected = selectedMethod === method;
                return (
                  <Pressable
                    key={method}
                    style={[
                      styles.paymentOption,
                      isSelected && styles.selectedPaymentOption,
                    ]}
                    onPress={() => setSelectedMethod(method)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                  >
                    <Text style={styles.paymentLabel}>{method}</Text>
                    <View
                      style={[
                        styles.radioOuter,
                        isSelected && styles.radioOuterSelected,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!isPaid ? (
          <Pressable
            style={styles.payButton}
            onPress={() => void handlePayment()}
            disabled={isCreatingOrder}
            accessibilityRole="button"
          >
            <Text style={styles.payButtonText}>
              {isCreatingOrder ? 'Creating order...' : `Pay ₹${bill.totalAmount}`}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          style={styles.previewRatingButton}
          onPress={handleGoToRating}
          accessibilityRole="button"
        >
          <Text style={styles.previewRatingText}>Rate this service</Text>
        </Pressable>

        <Pressable
          style={styles.disputeButton}
          onPress={() => setDisputeModalVisible(true)}
          accessibilityRole="button"
        >
          <Text style={styles.disputeText}>
            Something wrong with this bill?{' '}
            <Text style={styles.disputeLink}>Raise a dispute</Text>
          </Text>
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
            <Text style={localStyles.modalTitle}>Raise a billing dispute</Text>
            <TextInput
              style={localStyles.disputeInput}
              placeholder="Describe the billing issue..."
              multiline
              value={disputeText}
              onChangeText={setDisputeText}
              maxLength={2000}
            />
            <AppButton
              title="Submit dispute"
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
  orderCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: 6,
  },
  orderTitle: {
    fontWeight: '700',
    color: COLORS.primary,
    fontSize: 14,
  },
  orderText: {
    fontSize: 13,
    color: COLORS.text,
  },
  verifyButton: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  verifyButtonText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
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
