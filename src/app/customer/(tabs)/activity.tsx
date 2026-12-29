import React, { useCallback, useEffect, useRef, useState } from 'react';
import { styles } from '../../../styles/customer/customerActivity.styles';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { customerBookingService } from '../../../services/customerBookingService';
import type { CustomerBookingDetail } from '../../../types/customer';
import { parseApiError } from '../../../utils/apiError';
import { isBookingRebookable } from '../../../utils/rebookEligibility';
import RebookHelperModal from '../../../components/customer/booking/RebookHelperModal';
import { isAwaitingScheduledTime } from '../../../utils/scheduledFulfilment';
import { releaseNavigationFocus } from '../../../utils/navigationFocus';
import { COLORS, SPACING } from '../../../constants/theme';

type ActivityTab = 'active' | 'past';

function getStatusColors(status: string): { bg: string; text: string } {
  switch (status) {
    case 'PAID':
    case 'COMPLETED':
      return { bg: '#E6F4F1', text: '#0C7D68' };
    case 'CANCELLED':
    case 'NO_HELPER':
      return { bg: '#FCE8E8', text: '#C62828' };
    default:
      return { bg: '#FFF8DF', text: '#92400E' };
  }
}

export default function CustomerActivityScreen() {
  const [selectedTab, setSelectedTab] = useState<ActivityTab>('active');
  const [bookings, setBookings] = useState<CustomerBookingDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [rebookTarget, setRebookTarget] = useState<CustomerBookingDetail | null>(null);
  const requestIdRef = useRef(0);
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const style = document.createElement('style');
    style.id = 'customer-activity-scrollbar-style';
    style.textContent = `
      #customer-activity-scroll {
        scrollbar-width: auto;
        scrollbar-color: #151629 #F1F2F6;
        scrollbar-gutter: stable;
      }

      #customer-activity-scroll::-webkit-scrollbar {
        width: 12px;
      }

      #customer-activity-scroll::-webkit-scrollbar-track {
        background: #F1F2F6;
        border-radius: 10px;
      }

      #customer-activity-scroll::-webkit-scrollbar-thumb {
        background: #151629;
        border: 3px solid #F1F2F6;
        border-radius: 10px;
      }

      #customer-activity-scroll::-webkit-scrollbar-thumb:hover {
        background: #151629;
      }
    `;

    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);
  const isActive = selectedTab === 'active';

  const loadBookings = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await customerBookingService.listBookings({
        state: isActive ? 'ACTIVE' : 'HISTORY',
        page: 0,
        size: 20,
      });
      if (requestId === requestIdRef.current) {
        setBookings(response.content);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setErrorMessage(parseApiError(error).userMessage);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [isActive]);

  useFocusEffect(
    useCallback(() => {
      void loadBookings();
    }, [loadBookings])
  );

  const handleOpenBooking = (item: CustomerBookingDetail) => {
    releaseNavigationFocus();

    if (!isActive) {
      if (item.status === 'COMPLETED' || item.status === 'PAID') {
        router.push({
          pathname: '/customer/bill',
          params: { bookingId: String(item.id) },
        });
        return;
      }

      router.push({
        pathname: '/customer/booking-details',
        params: { bookingId: String(item.id) },
      });
      return;
    }

    if (isAwaitingScheduledTime(item)) {
      router.push({
        pathname: '/customer/booking-details',
        params: { bookingId: String(item.id) },
      });
      return;
    }

    switch (item.status) {
      case 'SEARCHING':
        router.push({
          pathname: '/customer/finding-helper',
          params: { bookingId: String(item.id) },
        });
        break;

      case 'ASSIGNED':
      case 'EN_ROUTE':
        router.push({
          pathname: '/customer/helper-on-way',
          params: { bookingId: String(item.id) },
        });
        break;

      case 'STARTED':
        router.push({
          pathname: '/customer/active-job',
          params: { bookingId: String(item.id) },
        });
        break;

      case 'COMPLETED':
      case 'PAID':
        router.push({
          pathname: '/customer/bill',
          params: { bookingId: String(item.id) },
        });
        break;

      default:
        break;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        nativeID="customer-activity-scroll"
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={localStyles.headerRow}>
          <Text style={styles.headerTitle}>Activity</Text>
          <Pressable
            style={localStyles.refreshBtn}
            onPress={() => void loadBookings()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Refresh bookings"
          >
            <Ionicons name="refresh" size={20} color="#151629" />
          </Pressable>
        </View>

        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tab, isActive && styles.selectedTab]}
            onPress={() => setSelectedTab('active')}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.tabText, isActive && styles.selectedTabText]}>
              Active
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, !isActive && styles.selectedTab]}
            onPress={() => setSelectedTab('past')}
            accessibilityRole="tab"
            accessibilityState={{ selected: !isActive }}
          >
            <Text style={[styles.tabText, !isActive && styles.selectedTabText]}>
              Past
            </Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color="#151629" />
            <Text style={styles.emptyDescription}>Loading bookings...</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.emptyState}>
            <Text style={localStyles.errorText}>{errorMessage}</Text>
            <Pressable onPress={() => void loadBookings()} style={localStyles.retryBtn}>
              <Text style={localStyles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : bookings.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
              <Ionicons name="time-outline" size={28} color="#151629" />
            </View>
            <Text style={styles.emptyTitle}>
              {isActive ? 'No active bookings' : 'No past bookings'}
            </Text>
            <Text style={styles.emptyDescription}>
              {isActive
                ? 'Your ongoing service bookings will appear here.'
                : 'Completed or cancelled bookings will appear here.'}
            </Text>
          </View>
        ) : (
          <View style={styles.activityList}>
            {bookings.map((item) => {
              const badge = getStatusColors(item.status);
              return (
                <Pressable
                  key={item.id}
                  style={styles.activityCard}
                  onPress={() => handleOpenBooking(item)}
                >
                  <View style={styles.activityHeader}>
                    <Text style={styles.serviceName}>{item.categoryName}</Text>
                    <View
                      style={[styles.statusBadge, { backgroundColor: badge.bg }]}
                    >
                      <Text style={[styles.statusText, { color: badge.text }]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.activityDetails}>
                    Booking #{item.id}
                    {item.createdAt ? ` · ${new Date(item.createdAt).toLocaleDateString()}` : ''}
                    {item.helperName ? ` · ${item.helperName}` : ''}
                  </Text>

                  <View style={styles.activityFooter}>
                    <Text style={styles.activitySummary} numberOfLines={1}>
                      {item.estimatedHours} hr · {item.addressText}
                    </Text>
                    <Text style={styles.activityAmount}>
                      ₹{item.estimateAmount}
                    </Text>
                  </View>

                  {!isActive && isBookingRebookable(item.status, item.helperId) ? (
                    <Pressable
                      style={localStyles.rebookBtn}
                      onPress={(event) => {
                        event.stopPropagation?.();
                        setRebookTarget(item);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Rebook ${item.helperName || 'helper'}`}
                    >
                      <Text style={localStyles.rebookBtnText}>Rebook Helper</Text>
                    </Pressable>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <RebookHelperModal
        visible={Boolean(rebookTarget)}
        helperId={rebookTarget?.helperId ?? null}
        helperName={rebookTarget?.helperName ?? null}
        initialCategoryId={rebookTarget?.categoryId ?? null}
        onClose={() => setRebookTarget(null)}
      />
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rebookBtn: {
    marginTop: SPACING.sm,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFF2C2',
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  rebookBtnText: {
    color: '#151629',
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
