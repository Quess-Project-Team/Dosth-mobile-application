import React, { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Linking,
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
import { paymentService } from '../../services/paymentService';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  BookingBill,
  CustomerBookingDetail,
  PaymentOrderResponse,
  PaymentStatusResponse,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { isBookingRebookable } from '../../utils/rebookEligibility';
import RebookHelperModal from '../../components/customer/booking/RebookHelperModal';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { styles } from '../../styles/customer/customerBill.styles';

type PaymentMethod = 'UPI' | 'Card' | 'Netbanking';
const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Card', 'Netbanking'];
const DEMO_RAZORPAY_TEST_URL =
  'https://razorpay.com/payment-link/plink_UFuBvdJy2tU74R/test';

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
  const [rebookModalVisible, setRebookModalVisible] = useState(false);
  const [disputeRefreshTrigger, setDisputeRefreshTrigger] = useState(0);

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
    const run = async () => {
      await loadBill();
    };
    void run();
  }, [loadBill]);

  const handlePayment = async () => {
    if (!Number.isFinite(bookingId) || isCreatingOrder) return;

    setIsCreatingOrder(true);
    try {
      const isDemoMode =
        process.env.EXPO_PUBLIC_DEMO_MODE === 'true';

      if (isDemoMode) {
        await Linking.openURL(DEMO_RAZORPAY_TEST_URL);
        platformAlert.show(
          'Razorpay Test Mode (Demo)',
          'Redirected to the fixed ₹299 Razorpay Test Mode demo payment link.'
        );
        return;
      }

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
          <View style={styles.headerLeft}>
            <Pressable
              style={localStyles.backToActivityBtn}
              onPress={() => {
                releaseNavigationFocus();
                router.replace('/customer/(tabs)/activity');
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Back to Activity"
            >
              <Ionicons name="arrow-back" size={18} color="#151629" />
            </Pressable>
            <Text style={styles.title}>Your bill</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isPaid ? styles.statusBadgePaid : null,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isPaid ? styles.statusTextPaid : null,
              ]}
            >
              {isPaid ? 'Paid' : booking?.status || 'Completed'}
            </Text>
          </View>
        </View>

        <View style={styles.totalPayableCard}>
          <View style={styles.totalPayableTextGroup}>
            <Text style={styles.totalPayableLabel}>Total payable</Text>
            <Text style={styles.totalPayableAmount}>₹{bill.totalAmount}</Text>
          </View>
          <View style={styles.totalPayableIconCircle}>
            <Ionicons name="receipt-outline" size={22} color="#151629" />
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

        {isBookingRebookable(booking?.status, booking?.helperId) ? (
          <Pressable
            style={styles.previewRatingButton}
            onPress={() => setRebookModalVisible(true)}
            accessibilityRole="button"
          >
            <Text style={styles.previewRatingText}>Rebook Helper</Text>
          </Pressable>
        ) : null}

        <DisputeStatusBanner
          bookingId={bookingId}
          fetchDisputes={customerBookingService.getDisputes}
          refreshTrigger={disputeRefreshTrigger}
        />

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

      <RebookHelperModal
        visible={rebookModalVisible}
        helperId={booking?.helperId ?? null}
        helperName={booking?.helperName ?? null}
        initialCategoryId={booking?.categoryId ?? null}
        onClose={() => setRebookModalVisible(false)}
      />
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
  backToActivityBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
