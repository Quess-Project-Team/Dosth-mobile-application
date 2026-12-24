import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { API_BASE_URL } from '../../services/api';
import { customerBookingService } from '../../services/customerBookingService';
import { customerCatalogService } from '../../services/customerCatalogService';
import type {
  PreviousHelper,
  PreviousHelperFilter,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { resolveCatalogImageUrl } from '../../utils/catalogImageUrl';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { platformAlert } from '../../utils/platformAlert';
import { styles } from '../../styles/customer/previousHelpers.styles';

type FilterOption = 'Recent' | 'Top Rated' | 'Available Now';

const FILTERS: { label: FilterOption; value: PreviousHelperFilter }[] = [
  { label: 'Recent', value: 'RECENT' },
  { label: 'Top Rated', value: 'TOP_RATED' },
  { label: 'Available Now', value: 'AVAILABLE_NOW' },
];

const PAGE_SIZE = 20;

function getAvailabilityLabel(helper: PreviousHelper): string {
  if (helper.bookingEligible) {
    return 'Online · Available Now';
  }
  if (!helper.online) {
    return 'Offline';
  }
  if (!helper.gpsFresh) {
    return 'Online · Location Stale';
  }
  if (helper.eligibilityReasons.length > 0) {
    return `Unavailable (${helper.eligibilityReasons[0]})`;
  }
  return 'Online · Currently Unavailable';
}

export default function PreviousHelpersScreen() {
  const {
    bookingId: rawBookingId,
    selectedHelperId: rawSelectedHelperId,
    selectedHelperName: rawSelectedHelperName,
    categoryId: rawCategoryId,
    categoryName: rawCategoryName,
  } = useLocalSearchParams<{
    bookingId?: string;
    selectedHelperId?: string;
    selectedHelperName?: string;
    categoryId?: string;
    categoryName?: string;
  }>();

  const targetBookingId = rawBookingId ? Number(rawBookingId) : NaN;
  const hasTargetedBooking =
    Number.isSafeInteger(targetBookingId) && targetBookingId > 0;
  const targetHelperId = rawSelectedHelperId ? Number(rawSelectedHelperId) : NaN;
  const hasTargetedHelper =
    Number.isSafeInteger(targetHelperId) && targetHelperId > 0;
  const targetCategoryId = rawCategoryId ? Number(rawCategoryId) : NaN;
  const hasTargetedCategory =
    Number.isSafeInteger(targetCategoryId) && targetCategoryId > 0;
  const hasInvalidTargetParams =
    (rawSelectedHelperId !== undefined && !hasTargetedHelper) ||
    (hasTargetedHelper && (!hasTargetedBooking || !hasTargetedCategory));

  const [targetedBookingTaskIds, setTargetedBookingTaskIds] = useState<number[]>([]);

  const [selectedFilter, setSelectedFilter] =
    useState<PreviousHelperFilter>('RECENT');
  const [helpers, setHelpers] = useState<PreviousHelper[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isAvailabilityStale, setIsAvailabilityStale] = useState(false);
  const [failedAvatarUris, setFailedAvatarUris] = useState<Record<string, boolean>>({});
  const [errorMessage, setErrorMessage] = useState('');

  const requestIdRef = useRef(0);
  const loadingMoreRequestIdRef = useRef<number | null>(null);
  const isNavigatingRef = useRef(false);

  const fetchHelpers = useCallback(
    async (
      filter: PreviousHelperFilter,
      targetPage: number,
      mode: 'initial' | 'refresh' | 'more'
    ) => {
      if (mode === 'more') {
        if (loadingMoreRequestIdRef.current !== null) return;
      }
      const requestId = ++requestIdRef.current;
      if (mode === 'more') {
        loadingMoreRequestIdRef.current = requestId;
      }

      if (mode === 'initial') {
        setIsLoading(true);
        setErrorMessage('');
      } else if (mode === 'refresh') {
        setIsRefreshing(true);
        setErrorMessage('');
      } else {
        setIsLoadingMore(true);
      }

      try {
        if (hasInvalidTargetParams) {
          setHelpers([]);
          setTotalElements(0);
          setPage(0);
          setHasMore(false);
          setIsAvailabilityStale(true);
          setErrorMessage('Invalid helper selection for rebooking.');
          return;
        }

        if (hasTargetedHelper) {
          const bookingDetail =
            await customerBookingService.getBookingDetails(targetBookingId);
          if (requestId !== requestIdRef.current) return;

          if (
            bookingDetail.helperId !== targetHelperId ||
            bookingDetail.categoryId !== targetCategoryId
          ) {
            setHelpers([]);
            setTotalElements(0);
            setPage(0);
            setHasMore(false);
            setIsAvailabilityStale(true);
            setTargetedBookingTaskIds([]);
            setErrorMessage(
              'Selected booking details do not match the helper or service.'
            );
            return;
          }

          const bookingRecord = bookingDetail as unknown as {
            taskId?: number;
            taskIds?: number[];
            tasks?: { taskId?: number; id?: number }[];
          };
          const extractedTaskIds = Array.isArray(bookingRecord.taskIds)
            ? bookingRecord.taskIds.filter((id): id is number =>
                Number.isSafeInteger(id)
              )
            : Array.isArray(bookingRecord.tasks)
              ? bookingRecord.tasks
                  .map((t) => t.taskId ?? t.id)
                  .filter((id): id is number => Number.isSafeInteger(id))
              : Number.isSafeInteger(bookingRecord.taskId)
                ? [bookingRecord.taskId as number]
                : [];
          setTargetedBookingTaskIds(extractedTaskIds);

          let currentPage = 0;
          let matchedHelper: PreviousHelper | undefined;
          let isLastPage = false;

          while (!isLastPage) {
            const result = await customerCatalogService.getPreviousHelpers(
              'RECENT',
              currentPage,
              PAGE_SIZE
            );
            if (requestId !== requestIdRef.current) return;

            matchedHelper = result.content.find((h) => h.id === targetHelperId);
            if (matchedHelper || result.last) {
              isLastPage = true;
            } else {
              currentPage += 1;
            }
          }

          setPage(0);
          setHasMore(false);
          setIsAvailabilityStale(false);

          if (matchedHelper) {
            setHelpers([matchedHelper]);
            setTotalElements(1);
          } else {
            setHelpers([]);
            setTotalElements(0);
            setIsAvailabilityStale(true);
            setErrorMessage(
              rawSelectedHelperName
                ? `${rawSelectedHelperName} is not currently available for direct rebooking.`
                : 'The selected helper is not currently available for direct rebooking.'
            );
          }
          return;
        }

        const result = await customerCatalogService.getPreviousHelpers(
          filter,
          targetPage,
          PAGE_SIZE
        );
        if (requestId !== requestIdRef.current) return;

        setPage(result.page);
        setHasMore(!result.last);
        setTotalElements(result.totalElements);

        if (targetPage === 0) {
          setIsAvailabilityStale(false);
          setHelpers(result.content);
        } else {
          setHelpers((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const next = result.content.filter((item) => !seen.has(item.id));
            return [...prev, ...next];
          });
        }
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        setIsAvailabilityStale(true);
        if (hasTargetedHelper) {
          setHelpers([]);
          setTotalElements(0);
          setTargetedBookingTaskIds([]);
        }
        setErrorMessage(parseApiError(error).userMessage);
      } finally {
        if (loadingMoreRequestIdRef.current === requestId) {
          loadingMoreRequestIdRef.current = null;
        }
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
          setIsLoadingMore(false);
        }
      }
    },
    [
      hasInvalidTargetParams,
      hasTargetedHelper,
      rawSelectedHelperName,
      targetBookingId,
      targetCategoryId,
      targetHelperId,
    ]
  );

  useFocusEffect(
    useCallback(() => {
      isNavigatingRef.current = false;
      void fetchHelpers(selectedFilter, 0, 'initial');
      return () => {
        requestIdRef.current += 1;
        loadingMoreRequestIdRef.current = null;
      };
    }, [fetchHelpers, selectedFilter])
  );

  const handleFilterChange = (nextFilter: PreviousHelperFilter) => {
    if (nextFilter === selectedFilter) return;
    setSelectedFilter(nextFilter);
    setPage(0);
    setHasMore(false);
  };

  const handleBack = () => {
    isNavigatingRef.current = true;
    releaseNavigationFocus();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/(tabs)');
    }
  };

  const handleExploreServices = () => {
    isNavigatingRef.current = true;
    releaseNavigationFocus();
    router.replace('/customer/(tabs)');
  };

  const handleBookAgain = (helper: PreviousHelper) => {
    if (isNavigatingRef.current || !helper.bookingEligible || isAvailabilityStale) return;

    if (hasTargetedCategory) {
      const targetedCategory = helper.eligibleCategories.find(
        (cat) => cat.categoryId === targetCategoryId && cat.tasks.length > 0
      );
      if (!targetedCategory) {
        platformAlert.warning(
          'Service Unavailable',
          `${helper.fullName} is not currently eligible for ${rawCategoryName || 'this service'}.`
        );
        return;
      }

      const targetedTask = targetedCategory.tasks.find((t) =>
        targetedBookingTaskIds.includes(t.taskId)
      );

      if (!targetedTask) {
        platformAlert.warning(
          'Task Unavailable',
          `${helper.fullName} is not currently eligible for the original task in ${rawCategoryName || 'this service'}.`
        );
        return;
      }

      isNavigatingRef.current = true;
      releaseNavigationFocus();
      router.push({
        pathname: '/customer/booking',
        params: {
          categoryId: String(targetedCategory.categoryId),
          taskId: String(targetedTask.taskId),
          selectedHelperId: String(helper.id),
          selectedHelperName: helper.fullName,
          assignmentMode: 'DIRECT',
        },
      });
      return;
    }

    const preferredCategory = helper.eligibleCategories.find(
      (cat) => cat.categoryId === helper.lastCompletedService.categoryId && cat.tasks.length > 0
    );
    const preferredTask = preferredCategory?.tasks.find((t) =>
      helper.lastCompletedService.taskIds.includes(t.taskId)
    );

    const fallbackCategory = helper.eligibleCategories.find(
      (cat) => cat.tasks.length > 0
    );
    const chosenCategory = preferredCategory ?? fallbackCategory;
    const chosenTask = preferredTask ?? chosenCategory?.tasks[0];

    if (!chosenCategory || !chosenTask) {
      platformAlert.warning(
        'Unavailable',
        'This helper currently has no eligible services for direct booking.'
      );
      return;
    }

    isNavigatingRef.current = true;
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/booking',
      params: {
        categoryId: String(chosenCategory.categoryId),
        taskId: String(chosenTask.taskId),
        selectedHelperId: String(helper.id),
        selectedHelperName: helper.fullName,
        assignmentMode: 'DIRECT',
      },
    });
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void fetchHelpers(selectedFilter, 0, 'refresh')}
            />
          }
        >
          {/* Header */}
          <View style={styles.headingRow}>
            <Pressable
              onPress={handleBack}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="chevron-back"
                size={22}
                color="#151629"
              />
            </Pressable>

            <View style={styles.headingText}>
              <Text style={styles.title}>
                Rebook a Helper
              </Text>

              <Text style={styles.subtitle}>
                Helpers you have booked before
              </Text>
            </View>
          </View>

          {/* Filter buttons */}
          <View style={styles.filters}>
            {FILTERS.map((filter) => {
              const selected = selectedFilter === filter.value;

              return (
                <Pressable
                  key={filter.value}
                  onPress={() => handleFilterChange(filter.value)}
                  style={[
                    styles.filterButton,
                    selected && styles.filterSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Filter by ${filter.label}`}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selected && styles.filterSelectedText,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Previous helpers section */}
          <Text style={styles.sectionTitle}>
            Your Previously Booked Helpers
          </Text>

          {isLoading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color="#151629" />
              <Text style={styles.emptyDescription}>
                Loading previous helpers...
              </Text>
            </View>
          ) : errorMessage && helpers.length === 0 ? (
            <View style={styles.stateBox}>
              <Ionicons
                name="alert-circle-outline"
                size={44}
                color="#B91C1C"
              />
              <Text style={styles.emptyTitle}>
                Could not load helpers
              </Text>
              <Text style={styles.emptyDescription}>
                {errorMessage}
              </Text>
              <Pressable
                onPress={() => void fetchHelpers(selectedFilter, 0, 'initial')}
                style={styles.exploreButton}
                accessibilityRole="button"
                accessibilityLabel="Retry"
              >
                <Text style={styles.exploreButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : helpers.length === 0 ? (
            <View style={styles.stateBox}>
              <Ionicons
                name="people-outline"
                size={48}
                color="#94A3B8"
              />

              <Text style={styles.emptyTitle}>
                {selectedFilter === 'RECENT' && totalElements === 0
                  ? 'No previous helpers yet'
                  : 'No matching helpers'}
              </Text>

              <Text style={styles.emptyDescription}>
                {selectedFilter === 'AVAILABLE_NOW'
                  ? 'None of your previous helpers are currently available for instant booking.'
                  : 'Your previously booked helpers will appear here. Book a service to get started.'}
              </Text>

              <Pressable
                onPress={handleExploreServices}
                style={styles.exploreButton}
                accessibilityRole="button"
                accessibilityLabel="Explore Services"
              >
                <Text style={styles.exploreButtonText}>
                  Explore Services
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={17}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {errorMessage ? (
                <View
                  style={{
                    backgroundColor: '#FEF2F2',
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#FECACA',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <Text style={{ flex: 1, fontSize: 13, color: '#991B1B' }}>
                    {errorMessage}
                  </Text>
                  <Pressable
                    onPress={() => void fetchHelpers(selectedFilter, 0, 'refresh')}
                    accessibilityRole="button"
                    accessibilityLabel="Retry refresh"
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#991B1B' }}>
                      Retry
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {helpers.map((helper) => {
                const avatarUri = resolveCatalogImageUrl(
                  helper.profilePictureUrl,
                  API_BASE_URL
                );
                const canBook = helper.bookingEligible && !isAvailabilityStale;
                const availabilityText = isAvailabilityStale
                  ? 'Availability unverified · Refresh to check'
                  : getAvailabilityLabel(helper);

                return (
                  <View
                    key={helper.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 14,
                      padding: 14,
                      borderWidth: 1,
                      borderColor: '#E2E4EC',
                      gap: 10,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      {avatarUri && !failedAvatarUris[avatarUri] ? (
                        <Image
                          source={{ uri: avatarUri }}
                          style={{ width: 48, height: 48, borderRadius: 24 }}
                          resizeMode="cover"
                          onError={() =>
                            setFailedAvatarUris((prev) =>
                              prev[avatarUri] ? prev : { ...prev, [avatarUri]: true }
                            )
                          }
                        />
                      ) : (
                        <View
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 24,
                            backgroundColor: '#F1F2F6',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Ionicons name="person" size={22} color="#151629" />
                        </View>
                      )}

                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: '#151629' }}>
                          {helper.fullName}
                        </Text>
                        <Text style={{ fontSize: 13, color: '#6B7280' }}>
                          {helper.ratingAverage != null
                            ? `★ ${helper.ratingAverage.toFixed(1)} (${helper.ratingCount})`
                            : 'No ratings yet'}{' '}
                          · {helper.completedBookingCount} bookings
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '600',
                            color: canBook ? '#0C7D68' : '#C62828',
                            marginTop: 2,
                          }}
                        >
                          {availabilityText}
                        </Text>
                      </View>
                    </View>

                    <Text style={{ fontSize: 13, color: '#4B5563' }}>
                      Last service: {helper.lastCompletedService.categoryName}
                      {helper.lastCompletedService.taskNames.length > 0
                        ? ` (${helper.lastCompletedService.taskNames.join(', ')})`
                        : ''}{' '}
                      · {new Date(helper.lastBookingAt).toLocaleDateString()}
                    </Text>

                    <Pressable
                      onPress={() => handleBookAgain(helper)}
                      disabled={!canBook}
                      style={[
                        styles.exploreButton,
                        !canBook && { opacity: 0.45 },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Book ${helper.fullName} again`}
                      accessibilityState={{ disabled: !canBook }}
                    >
                      <Text style={styles.exploreButtonText}>
                        {canBook ? 'Rebook Helper' : 'Unavailable'}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}

              {hasMore ? (
                <Pressable
                  onPress={() => {
                    if (!isLoadingMore) {
                      void fetchHelpers(selectedFilter, page + 1, 'more');
                    }
                  }}
                  disabled={isLoadingMore}
                  style={styles.exploreButton}
                  accessibilityRole="button"
                  accessibilityLabel="Load more helpers"
                >
                  <Text style={styles.exploreButtonText}>
                    {isLoadingMore ? 'Loading...' : 'Load More'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
