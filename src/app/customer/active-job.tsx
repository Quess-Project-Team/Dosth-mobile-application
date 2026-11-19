
import React, { useState } from 'react';

import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { styles } from '../../styles/customer/customerActiveJob.styles';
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