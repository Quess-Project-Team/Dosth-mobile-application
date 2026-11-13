
import React, { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import {
  COLORS,
  FONT_WEIGHT,
} from '../../constants/theme';
import { platformAlert } from '../../utils/platformAlert';

type PaymentMethod = 'UPI' | 'Card' | 'Netbanking';

type BillParams = {
  service?: string;
  estimatedHours?: string;
  extraMinutes?: string;
};

// Frontend demo billing configuration.
// Actual billing will be calculated and verified by the backend.
const BILL = {
  rate: 300,
};

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Card',
  'Netbanking',
];


export default function BillScreen() {
  // Receive booking details from Page 8.
  const params = useLocalSearchParams<BillParams>();

  // Read the customer's selected booking hours.
  const parsedHours = Number(params.estimatedHours);

  const selectedHours =
    Number.isFinite(parsedHours) && parsedHours > 0
      ? parsedHours
      : 2;

  // Calculate the original booking charge.
  const baseMinutes = selectedHours * 60;
  const baseAmount = selectedHours * BILL.rate;

  // Add 30 minutes only when approved.
  // Demo assumes the additional 30 minutes were worked.
  const extraMinutes =
    params.extraMinutes === '30' ? 30 : 0;

  const extraCharge =
    (extraMinutes / 60) * BILL.rate;

  // Calculate final duration and total.
  const totalMinutes = baseMinutes + extraMinutes;
  const totalAmount = baseAmount + extraCharge;

  // Format the duration displayed on the Bill Screen.
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const timeWorked =
    minutes === 0
      ? `${hours} h`
      : `${hours} h ${minutes} min`;

  const billingBreakdown =
    `${totalMinutes / 30} * 30 min = ${totalMinutes} min`;

  // Keep the existing payment selection.
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>('UPI');

  // Keep all your existing functions below unchanged.


  // Payment is not connected to Razorpay yet.
  const handlePayment = () => {
    platformAlert.show(
      'Payment integration pending',
      `${selectedMethod} selected for ₹${totalAmount}. ` +
        'This is a frontend preview. No payment has been made. ' +
        'Razorpay integration will be connected later.'
    );
  };

  // Dispute workflow will be connected during backend integration.
  const handleDispute = () => {
    platformAlert.show(
      'Raise a dispute',
      'The dispute submission workflow will be connected ' +
        'during backend integration.'
    );
  };

  // Temporary navigation for testing Page 10.
  // This bypasses payment and must not be used as a real
  // payment confirmation.
  const handlePreviewRating = () => {
    router.push({
      pathname: '/customer/rating',
      params: {
        amount: String(totalAmount),
        helperName: 'Ravi',
      },
    });
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Your bill
          </Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              Job completed
            </Text>
          </View>
        </View>

        {/* Bill summary */}
        <View style={styles.billCard}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              Time worked
            </Text>

            <Text style={styles.billValue}>
              {timeWorked}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              Billed as
            </Text>

            <Text style={styles.billValue}>
              {billingBreakdown}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>
              Rate
            </Text>

            <Text style={styles.billValue}>
              ₹{BILL.rate} / hour
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Total to pay
            </Text>

            <Text style={styles.totalAmount}>
              ₹{totalAmount}
            </Text>
          </View>

          <Text style={styles.billNote}>
            Demo calculation based on the booked time
            and approved extra minutes. Actual worked
            time and charges will be verified by the
            backend.
          </Text>
        </View>

        {/* Payment method heading */}
        <Text style={styles.sectionTitle}>
          Pay with
        </Text>

        {/* Payment method selection */}
        <View style={styles.paymentOptions}>
          {PAYMENT_METHODS.map((method) => {
            const isSelected =
              selectedMethod === method;

            return (
              <Pressable
                key={method}
                style={[
                  styles.paymentOption,
                  isSelected &&
                    styles.selectedPaymentOption,
                ]}
                onPress={() =>
                  setSelectedMethod(method)
                }
                accessibilityRole="radio"
                accessibilityState={{
                  checked: isSelected,
                }}
                accessibilityLabel={`Pay using ${method}`}
              >
                <Text style={styles.paymentLabel}>
                  {method}
                </Text>

                <View
                  style={[
                    styles.radioOuter,
                    isSelected &&
                      styles.radioOuterSelected,
                  ]}
                >
                  {isSelected && (
                    <View
                      style={styles.radioInner}
                    />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Fixed bottom payment section */}
      <View style={styles.footer}>
        <Text style={styles.paymentNote}>
          Payments will be processed by Razorpay.
          Your booking will be marked paid only
          after successful payment confirmation.
        </Text>

        {/* Existing payment button */}
        <Pressable
          style={styles.payButton}
          onPress={handlePayment}
          accessibilityRole="button"
          accessibilityLabel={`Preview payment of ₹${totalAmount}`}
        >
          <Text style={styles.payButtonText}>
            Pay ₹{totalAmount}
          </Text>
        </Pressable>

        {/* Temporary button for Page 10 testing */}
        <Pressable
          style={styles.previewRatingButton}
          onPress={handlePreviewRating}
          accessibilityRole="button"
          accessibilityLabel="Preview rating screen"
        >
          <Text style={styles.previewRatingText}>
            Preview rating screen
          </Text>
        </Pressable>

        {/* Dispute action */}
        <Pressable
          style={styles.disputeButton}
          onPress={handleDispute}
          accessibilityRole="button"
          accessibilityLabel="Raise a billing dispute"
        >
          <Text style={styles.disputeText}>
            Something wrong with this bill?{' '}
            <Text style={styles.disputeLink}>
              Raise a dispute
            </Text>
          </Text>
        </Pressable>

        <Text style={styles.previewNote}>
          UI preview only. No real payment is processed.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },

  title: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  statusBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },

  statusText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
  },

  billCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    marginBottom: 18,
  },

  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 11,
  },

  billLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  billValue: {
    fontSize: 13,
    color: COLORS.text,
    textAlign: 'right',
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 1,
    marginBottom: 12,
  },

  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  totalLabel: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  totalAmount: {
    fontSize: 23,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  billNote: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 10,
  },

  paymentOptions: {
    gap: 9,
  },

  paymentOption: {
    minHeight: 48,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#C9D0CC',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  selectedPaymentOption: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  paymentLabel: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.medium,
  },

  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#B9C2BD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioOuterSelected: {
    borderColor: COLORS.primary,
    borderWidth: 3,
  },

  radioInner: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },

  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: COLORS.background,
  },

  paymentNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 13,
  },

  payButton: {
    height: 48,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  payButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
  },

  // Temporary test button.
  // Not part of the approved production design.
  previewRatingButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
  },

  previewRatingText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: FONT_WEIGHT.semibold,
  },

  disputeButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },

  disputeText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  disputeLink: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },

  previewNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 10,
  },
});
