import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  AppState,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import WeeklyEarningsCard from '../../../components/helper/earnings/WeeklyEarningsCard';
import RecentJobCard from '../../../components/helper/earnings/RecentJobCard';
import DisputeStatusBanner from '../../../components/common/DisputeStatusBanner';
import ReportProblemModal from '../../../components/common/ReportProblemModal';
import type { DailyEarning } from '../../../components/helper/earnings/EarningsChart';

import { helperService } from '../../../services/helperService';
import type { HelperEarningsResponse } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../../constants/theme';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const ORDERED_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export default function HelperEarningsScreen() {
  const [earnings, setEarnings] = useState<HelperEarningsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedDisputeBookingId, setSelectedDisputeBookingId] = useState<number | null>(null);
  const [disputeRefreshTrigger, setDisputeRefreshTrigger] = useState(0);

  const requestIdRef = useRef(0);

  // A background refresh keeps the current figures on screen; the newest request wins.
  const loadEarnings = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setErrorMessage('');
    try {
      const response = await helperService.getEarnings({
        page: 0,
        size: 20,
        period: 'ALL',
      });
      if (requestId === requestIdRef.current) setEarnings(response);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setErrorMessage(parseApiError(error).userMessage);
      }
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, []);

  const retry = () => {
    setIsLoading(true);
    void loadEarnings();
  };

  // Tabs stay mounted, so a payment made after the first visit needs a refetch.
  useFocusEffect(
    useCallback(() => {
      void loadEarnings();
    }, [loadEarnings])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void loadEarnings();
    });
    return () => subscription.remove();
  }, [loadEarnings]);

  const dailyData: DailyEarning[] = useMemo(() => {
    const totals: Record<string, number> = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };

    for (const entry of earnings?.entries || []) {
      const date = new Date(entry.createdAt);
      if (!Number.isNaN(date.getTime())) {
        const day = WEEKDAYS[date.getUTCDay()];
        totals[day] = (totals[day] || 0) + Number(entry.amount || 0);
      }
    }

    return ORDERED_WEEKDAYS.map((day) => ({
      day,
      amount: totals[day] || 0,
    }));
  }, [earnings?.entries]);

  const entries = earnings?.entries || [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>FINANCIAL OVERVIEW</Text>
          <Text style={styles.title}>Earnings</Text>
          <Text style={styles.subtitle}>
            Track your completed jobs and payouts.
          </Text>
        </View>

        <Pressable onPress={retry} style={styles.headerBadge} accessibilityRole="button" accessibilityLabel="Refresh earnings">
          <Text style={styles.headerBadgeText}>₹</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateText}>Loading earnings...</Text>
        </View>
      ) : errorMessage && !earnings ? (
        <View style={styles.stateBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable onPress={retry} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <WeeklyEarningsCard
            totalEarned={Number(earnings?.totalEarned ?? 0)}
            dailyData={dailyData}
            periodLabel={`${earnings?.totalJobs ?? 0} jobs`}
          />

          <View style={styles.section}>
            <View style={styles.recentJobsHeader}>
              <View>
                <Text style={styles.sectionTitle}>Ledger entries</Text>
                <Text style={styles.sectionSubtitle}>
                  Your recorded helper earnings
                </Text>
              </View>

              <View style={styles.payoutBadge}>
                <View style={styles.payoutDot} />
                <Text style={styles.payoutBadgeText}>
                  {earnings?.payoutStatus || 'LEDGER'}
                </Text>
              </View>
            </View>

            {entries.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.stateText}>
                  No ledger earnings recorded yet. Complete paid jobs to see entries here.
                </Text>
              </View>
            ) : (
              <View style={styles.jobsList}>
                {entries.map((entry) => (
                  <View key={entry.id} style={styles.entryWrapper}>
                    <RecentJobCard
                      service={`Booking #${entry.bookingId}`}
                      date={new Date(entry.createdAt).toLocaleDateString()}
                      amount={Number(entry.amount || 0)}
                      duration={entry.entryType || 'HELPER_EARNING'}
                      paymentStatus={
                        entry.paymentStatus === 'SUCCESS' || entry.paymentStatus === 'PAID'
                          ? 'Paid'
                          : 'Awaiting payment'
                      }
                    />
                    <DisputeStatusBanner
                      bookingId={entry.bookingId}
                      fetchDisputes={helperService.getDisputes}
                      refreshTrigger={disputeRefreshTrigger}
                    />
                    <Pressable
                      style={styles.reportLinkButton}
                      onPress={() => setSelectedDisputeBookingId(entry.bookingId)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.reportLinkText}>Report a Problem</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.payoutInfoCard}>
            <View style={styles.payoutInfoIcon}>
              <Text style={styles.payoutInfoIconText}>↗</Text>
            </View>

            <View style={styles.payoutInfoContent}>
              <Text style={styles.payoutInfoTitle}>Earnings breakdown</Text>
              <Text style={styles.payoutInfoDescription}>
                Gross: ₹{Number(earnings?.grossAmount ?? 0)} · Commission: ₹
                {Number(earnings?.commissionAmount ?? 0)} · Net: ₹
                {Number(earnings?.totalEarned ?? 0)}
              </Text>
            </View>
          </View>
        </>
      )}

      <ReportProblemModal
        visible={selectedDisputeBookingId !== null}
        bookingId={selectedDisputeBookingId ?? 0}
        onClose={() => setSelectedDisputeBookingId(null)}
        onSubmit={async ({ category, description }) => {
          if (!selectedDisputeBookingId) {
            throw new Error('No booking selected.');
          }
          await helperService.raiseDispute(
            selectedDisputeBookingId,
            description,
            category
          );
        }}
        onSubmitted={() => {
          setDisputeRefreshTrigger((prev) => prev + 1);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.5,
    marginBottom: SPACING.xs,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
  },
  headerBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBadgeText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  stateBox: {
    paddingVertical: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  section: {
    marginTop: SPACING.xl,
  },
  recentJobsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
  },
  payoutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    gap: 6,
  },
  payoutDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  payoutBadgeText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
  jobsList: {
    gap: SPACING.md,
  },
  payoutInfoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 18,
    padding: SPACING.md,
    marginTop: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  payoutInfoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  payoutInfoIconText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  payoutInfoContent: {
    flex: 1,
  },
  payoutInfoTitle: {
    color: COLORS.primaryDark,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.xs,
  },
  payoutInfoDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },
  entryWrapper: {
    gap: SPACING.xs,
  },
  reportLinkButton: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
    paddingHorizontal: SPACING.xs,
  },
  reportLinkText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },
});
