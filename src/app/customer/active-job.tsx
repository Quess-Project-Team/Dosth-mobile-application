
import React, { useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_WEIGHT,
} from '../../constants/theme';

type OvertimeDecision = 'APPROVED' | 'DECLINED' | null;

type BookingParams = {
  service?: string;
  address?: string;
  estimatedHours?: string;
};

// Sample values for the frontend preview.
// Actual timer and charges will come from the backend.
const DEMO_JOB = {
  helperName: 'Ravi K.',
  helperInitials: 'RK',
  startedAt: '4:30 PM',
  elapsedTime: '01:12:40',
};

const HOURLY_RATE = 300;
const EXTRA_MINUTES = 30;

export default function ActiveJobScreen() {
  const { service, address, estimatedHours } =
    useLocalSearchParams<BookingParams>();

  const [overtimeDecision, setOvertimeDecision] =
    useState<OvertimeDecision>(null);

  const serviceName = service || 'Cleaning';
  const serviceAddress = address || '12 Sample Street';

  // Customer's selected booking duration.
  const parsedHours = Number(estimatedHours);

  const selectedHours =
    Number.isFinite(parsedHours) && parsedHours > 0
      ? parsedHours
      : 2;

  // Original booking estimate.
  const baseMinutes = selectedHours * 60;
  const baseAmount = selectedHours * HOURLY_RATE;

  // Demo assumes approved extra time is fully worked.
  const extraMinutes =
    overtimeDecision === 'APPROVED'
      ? EXTRA_MINUTES
      : 0;

  const extraCharge =
    (extraMinutes / 60) * HOURLY_RATE;

  // Demonstration final total.
  const totalBillableMinutes =
    baseMinutes + extraMinutes;

  const totalAmount =
    baseAmount + extraCharge;

  // Navigate to Page 9 — Bill Screen.
  const handlePreviewBill = () => {
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/bill',
      params: {
        service: serviceName,
        estimatedHours: String(selectedHours),
        baseMinutes: String(baseMinutes),
        extraMinutes: String(extraMinutes),
        baseAmount: String(baseAmount),
        extraCharge: String(extraCharge),
        totalAmount: String(totalAmount),
      },
    });
  };

  // Approve additional time for frontend testing.
  const handleApprove = () => {
    if (overtimeDecision !== null) return;

    platformAlert.confirm(
      'Approve extra time?',
      'Approve 30 additional minutes for this demo? ' +
        'If the full extension is worked, the example ' +
        'bill increases by ₹150. No real payment is made.',
      () => setOvertimeDecision('APPROVED')
    );
  };

  // Decline additional time for frontend testing.
  const handleDecline = () => {
    if (overtimeDecision !== null) return;

    platformAlert.confirm(
      'Decline extra time?',
      'Decline the additional 30 minutes? ' +
        'The original booking estimate will remain unchanged.',
      () => setOvertimeDecision('DECLINED')
    );
  };

  const handleReportProblem = () => {
    platformAlert.show(
      'Report a problem',
      'Customer support and dispute reporting ' +
        'will be connected during backend integration.'
    );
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
        {/* Page Heading */}
        <View style={styles.header}>
          <Text style={styles.pageTitle}>
            Job in progress
          </Text>

          <View style={styles.startedBadge}>
            <Text style={styles.startedBadgeText}>
              Started {DEMO_JOB.startedAt}
            </Text>
          </View>
        </View>

        {/* Timer Card */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>
            Time worked
          </Text>

          <Text style={styles.timerValue}>
            {DEMO_JOB.elapsedTime}
          </Text>

          <Text style={styles.timerDescription}>
            Example timer only. Live job tracking will be
            connected during backend integration.
          </Text>
        </View>

        {/* Billing Summary */}
        <View style={styles.billingCard}>
          {/* Original Estimate */}
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>
              Estimate
            </Text>

            <Text style={styles.billingValue}>
              {baseMinutes} min · ₹{baseAmount}
            </Text>
          </View>

          {/* Total including approved overtime */}
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>
              Demo billable total
            </Text>

            <Text style={styles.billingValue}>
              {totalBillableMinutes} min · ₹{totalAmount}
            </Text>
          </View>

          <Text style={styles.billingDescription}>
            Billed in 30-minute blocks. Extra time is
            charged only when approved and worked.
          </Text>
        </View>

        {/* Overtime Request */}
        <View style={styles.overtimeCard}>
          <Text style={styles.overtimeTitle}>
            Ravi asks for 30 more minutes
          </Text>

          <Text style={styles.overtimeDescription}>
            This demo assumes the job reaches your{' '}
            {selectedHours}-hour estimate.
            Approving allows 30 additional minutes,
            adding ₹150 if the full extension is worked.
          </Text>

          {overtimeDecision === null ? (
            <View style={styles.actionRow}>
              <Pressable
                style={styles.approveButton}
                onPress={handleApprove}
                accessibilityRole="button"
                accessibilityLabel="Approve extra time"
              >
                <Text style={styles.approveText}>
                  Approve
                </Text>
              </Pressable>

              <Pressable
                style={styles.declineButton}
                onPress={handleDecline}
                accessibilityRole="button"
                accessibilityLabel="Decline extra time"
              >
                <Text style={styles.declineText}>
                  Decline
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.decisionResult}>
              <Text style={styles.decisionText}>
                {overtimeDecision === 'APPROVED'
                  ? 'Extra time approved (demo)'
                  : 'Extra time declined (demo)'}
              </Text>
            </View>
          )}
        </View>

        {/* Helper Information */}
        <View style={styles.helperCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {DEMO_JOB.helperInitials}
            </Text>
          </View>

          <View style={styles.helperDetails}>
            <Text style={styles.helperName}>
              {DEMO_JOB.helperName}
            </Text>

            <Text style={styles.helperSubtitle}>
              {serviceName} · {serviceAddress}
            </Text>
          </View>
        </View>

        {/* Demo Disclosure */}
        <Text style={styles.demoNote}>
          UI preview only. Time, helper details, charges
          and overtime requests are demonstration data,
          not live booking information.
        </Text>
      </ScrollView>

      {/* Fixed Bottom Actions */}
      <View style={styles.footer}>
        {/* Temporary navigation for frontend testing */}
        <Pressable
          style={styles.previewButton}
          onPress={handlePreviewBill}
          accessibilityRole="button"
          accessibilityLabel="Preview completed job and bill"
        >
          <Text style={styles.previewButtonText}>
            Preview completed job
          </Text>
        </Pressable>

        <Pressable
          style={styles.reportButton}
          onPress={handleReportProblem}
          accessibilityRole="button"
          accessibilityLabel="Report a problem"
        >
          <Text style={styles.reportText}>
            Report a problem
          </Text>
        </Pressable>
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
    paddingHorizontal: 19,
    paddingTop: 20,
    paddingBottom: SPACING.lg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: 14,
  },

  pageTitle: {
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  startedBadge: {
    backgroundColor: '#E1F7E9',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  startedBadgeText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#166534',
  },

  // Timer Card
  timerCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    minHeight: 139,
    paddingHorizontal: SPACING.md,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  timerLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 5,
  },

  timerValue: {
    fontSize: 46,
    lineHeight: 55,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  timerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  // Billing Summary
  billingCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 13,
    marginBottom: 14,
  },

  billingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: 7,
  },

  billingLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },

  billingValue: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
    textAlign: 'right',
  },

  billingDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  // Overtime Request
  overtimeCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
  },

  overtimeTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 9,
  },

  overtimeDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  approveButton: {
    flex: 1,
    height: 43,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  approveText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.surface,
  },

  declineButton: {
    flex: 1,
    height: 43,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  declineText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  decisionResult: {
    minHeight: 43,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },

  decisionText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    textAlign: 'center',
  },

  // Helper Information
  helperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 67,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#D1E6E2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  helperDetails: {
    flex: 1,
    minWidth: 0,
  },

  helperName: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 3,
  },

  helperSubtitle: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },

  // Demo note
  demoNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    textAlign: 'center',
  },

  // Fixed Bottom Actions
  footer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 19,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.background,
  },

  previewButton: {
    height: 46,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  previewButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
  },

  reportButton: {
    height: 43,
    borderWidth: 1,
    borderColor: '#C9D0CC',
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  reportText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#A61C1C',
  },
});
