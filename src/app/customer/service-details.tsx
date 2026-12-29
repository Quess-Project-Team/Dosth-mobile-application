import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { PromotionalCarousel } from '../../components/customer/promotions/PromotionalCarousel';
import type {
  PromotionAction,
  PromotionalBannerState,
} from '../../types/dynamicPromotions';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { styles } from '../../styles/customer/serviceDetails.styles';
import { COLORS } from '../../constants/theme';
import { customerCatalogService } from '../../services/customerCatalogService';
import { customerProfileService } from '../../services/customerProfileService';
import type {
  CategoryFormConfig,
  CategoryTask,
  CustomerAddress,
  EligibleHelper,
  ServiceCategory,
} from '../../types/customer';
import { getActiveCategoryTasks } from '../../utils/catalogOrdering';
import { parseApiError } from '../../utils/apiError';
import ScheduleFields from '../../components/customer/booking/ScheduleFields';
import type { ServiceBookingConfig } from '../../types/dynamicBooking';
import {
  getChosenScheduleIso,
  getScheduleWindow,
  isHelperSelectable,
} from '../../utils/scheduledFulfilment';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import CatalogServiceImage from '../../components/customer/home/CatalogServiceImage';
import CustomerAddressModal from '../../components/customer/address';

const SERVICE_PHOTO_CLEANING = require('../../../assets/services/service-cleaning.webp');
const SERVICE_PHOTO_HANDYMAN = require('../../../assets/services/service-handyman.webp');
const SERVICE_PHOTO_ERRANDS = require('../../../assets/services/service-errands.webp');
const SERVICE_PHOTO_INSTANT = require('../../../assets/services/service-instant-help.webp');
const SERVICE_PHOTO_AC = require('../../../assets/services/service-ac-appliance.webp');

function getCustomerServicePhoto(name: string) {
  const lower = name.trim().toLowerCase();
  if (lower.includes('ac') || lower.includes('appliance')) return SERVICE_PHOTO_AC;
  if (lower.includes('emerg') || lower.includes('instant')) return SERVICE_PHOTO_INSTANT;
  if (lower.includes('clean')) return SERVICE_PHOTO_CLEANING;
  if (lower.includes('errand')) return SERVICE_PHOTO_ERRANDS;
  if (lower.includes('handy') || lower.includes('repair') || lower.includes('carpent')) {
    return SERVICE_PHOTO_HANDYMAN;
  }
  return undefined;
}

type ServiceDetailsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      category: ServiceCategory;
      task: CategoryTask;
      config: CategoryFormConfig | null;
    };

function CollapsibleDescription({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [exceedsThreeLines, setExceedsThreeLines] = useState(() => {
    const trimmed = text.trim();
    return trimmed.split(/\r?\n/).length > 3 || trimmed.length > 140;
  });

  return (
    <View>
      <Text
        style={styles.description}
        numberOfLines={isExpanded ? undefined : 3}
        onTextLayout={(event) => {
          if (!isExpanded && event.nativeEvent.lines.length > 3) {
            setExceedsThreeLines(true);
          }
        }}
      >
        {text}
      </Text>
      {exceedsThreeLines ? (
        <Pressable
          style={styles.descriptionToggle}
          onPress={() => setIsExpanded((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel={isExpanded ? 'See less' : 'See more'}
          hitSlop={6}
        >
          <Text style={styles.descriptionToggleText}>
            {isExpanded ? 'See less' : 'See more'}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color="#151629"
          />
        </Pressable>
      ) : null}
    </View>
  );
}

interface InformationSectionProps {
  title: string;
  items?: string[] | null;
  included: boolean;
}

function InformationSection({
  title,
  items,
  included,
}: InformationSectionProps) {
  const validItems = (items ?? []).filter(
    (item) => typeof item === 'string' && item.trim().length > 0
  );

  if (validItems.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>

      {validItems.map((item, index) => (
        <View
          key={`${index}-${item}`}
          style={styles.informationRow}
        >
          <Ionicons
            name={
              included
                ? 'checkmark-circle-outline'
                : 'close-circle-outline'
            }
            size={21}
            color={included ? COLORS.success : COLORS.textSecondary}
          />

          <Text style={styles.informationText}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ServiceDetailsScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string;
    taskId?: string;
    addressText?: string;
    latitude?: string;
    longitude?: string;
  }>();

  const categoryId = Number(params.categoryId);
  const taskId = Number(params.taskId);

  const [loadState, setLoadState] =
    useState<ServiceDetailsState>({
      status: 'loading',
    });

  const [retryCount, setRetryCount] = useState(0);
  const [bannerState, setBannerState] = useState<PromotionalBannerState>({
    status: 'IDLE',
  });
  const bannerRequestIdRef = useRef(0);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const initialLocation = (() => {
    const lat = params.latitude !== undefined ? Number(params.latitude) : NaN;
    const lng = params.longitude !== undefined ? Number(params.longitude) : NaN;
    const text = params.addressText?.trim();
    if (
      text &&
      Number.isFinite(lat) &&
      lat >= -90 &&
      lat <= 90 &&
      Number.isFinite(lng) &&
      lng >= -180 &&
      lng <= 180
    ) {
      return { addressText: text, latitude: lat, longitude: lng };
    }
    return null;
  })();
  const [serviceLocation, setServiceLocation] = useState<{
    addressText: string;
    latitude: number;
    longitude: number;
  } | null>(initialLocation);
  const serviceLocationRef = useRef(serviceLocation);
  useEffect(() => {
    serviceLocationRef.current = serviceLocation;
  }, [serviceLocation]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [eligibleHelpers, setEligibleHelpers] = useState<EligibleHelper[]>([]);
  const [selectedHelper, setSelectedHelper] = useState<EligibleHelper | null>(null);
  const selectedHelperRef = useRef<EligibleHelper | null>(null);
  useEffect(() => {
    selectedHelperRef.current = selectedHelper;
  }, [selectedHelper]);
  const [selectionMode, setSelectionMode] = useState<'AUTO' | 'DIRECT' | 'NEEDS_RESELECTION'>('AUTO');
  const [selectedHelperContextKey, setSelectedHelperContextKey] = useState<string | null>(null);
  const [eligibleHelpersContextKey, setEligibleHelpersContextKey] = useState<string | null>(null);
  // Scheduling with a picked helper, offered only when the service supports it.
  const [directConfig, setDirectConfig] = useState<ServiceBookingConfig | null>(null);
  const [helperWhen, setHelperWhen] = useState<'NOW' | 'SCHEDULE'>('NOW');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [clockMs, setClockMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setClockMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    void customerCatalogService
      .getTaskFormConfig(categoryId, taskId, 'DIRECT')
      .then((config) => {
        if (active) setDirectConfig(config);
      })
      .catch(() => {
        if (active) setDirectConfig(null);
      });
    return () => {
      active = false;
    };
  }, [categoryId, taskId]);
  const canSchedule =
    directConfig?.supportsScheduled === true &&
    directConfig.categoryId === categoryId &&
    directConfig.taskId === taskId;
  const isScheduledSearch = canSchedule && helperWhen === 'SCHEDULE';
  const scheduleWindow = getScheduleWindow(directConfig?.scheduling);
  const scheduledAt = isScheduledSearch
    ? getChosenScheduleIso(scheduledDate, scheduledTime, clockMs, scheduleWindow)
    : null;
  // Sent only for a later booking, so loading the config never resets a "Now" selection.
  const searchHours =
    isScheduledSearch &&
    directConfig?.pricingModel === 'HOURLY' &&
    directConfig.duration.defaultValue >= 0.5 &&
    directConfig.duration.defaultValue <= 24 &&
    directConfig.duration.defaultValue % 0.5 === 0
      ? directConfig.duration.defaultValue
      : undefined;
  const whenKey = isScheduledSearch ? (scheduledAt ?? 'UNSET') : 'NOW';
  const currentContextKey = serviceLocation
    ? `${categoryId}:${taskId}:${serviceLocation.latitude},${serviceLocation.longitude}:${whenKey}`
    : null;
  const [helpersPage, setHelpersPage] = useState(0);
  const [hasMoreHelpers, setHasMoreHelpers] = useState(false);
  const [isLoadingHelpers, setIsLoadingHelpers] = useState(false);
  const [isLoadingMoreHelpers, setIsLoadingMoreHelpers] = useState(false);
  const [helpersError, setHelpersError] = useState('');
  const [loadMoreHelpersError, setLoadMoreHelpersError] = useState('');
  const [helperClearedNotice, setHelperClearedNotice] = useState('');
  const helperRequestIdRef = useRef(0);
  const helperAbortRef = useRef<AbortController | null>(null);
  const helperMoreAbortRef = useRef<AbortController | null>(null);
  const loadingMoreHelpersRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void customerProfileService
      .listAddresses()
      .then((list) => {
        if (!active) return;
        setSavedAddresses(list);
        if (!serviceLocationRef.current) {
          const def = list.find((a) => a.isDefault) || list[0] || null;
          if (def) {
            setSelectedAddressId(def.id);
            setServiceLocation({
              addressText: `${def.addressLine1}, ${def.city} ${def.postalCode}`,
              latitude: def.latitude,
              longitude: def.longitude,
            });
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setSavedAddresses([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadEligibleHelpers = useCallback(
    async (targetPage: number, mode: 'initial' | 'more') => {
      if (
        !Number.isSafeInteger(categoryId) ||
        categoryId <= 0 ||
        !Number.isSafeInteger(taskId) ||
        taskId <= 0 ||
        !serviceLocation ||
        !Number.isFinite(serviceLocation.latitude) ||
        !Number.isFinite(serviceLocation.longitude)
      ) {
        return;
      }

      if (isScheduledSearch && !scheduledAt) return;

      if (mode === 'more' && loadingMoreHelpersRef.current !== null) {
        return;
      }

      if (mode === 'initial') {
        helperAbortRef.current?.abort();
        helperMoreAbortRef.current?.abort();
      }

      const controller = new AbortController();
      if (mode === 'initial') {
        helperAbortRef.current = controller;
      } else {
        helperMoreAbortRef.current?.abort();
        helperMoreAbortRef.current = controller;
      }

      const reqId = ++helperRequestIdRef.current;
      if (mode === 'more') {
        loadingMoreHelpersRef.current = reqId;
        setIsLoadingMoreHelpers(true);
        setLoadMoreHelpersError('');
      } else {
        setIsLoadingHelpers(true);
        setHelpersError('');
        setLoadMoreHelpersError('');
      }

      const requestContextKey = `${categoryId}:${taskId}:${serviceLocation.latitude},${serviceLocation.longitude}:${whenKey}`;

      try {
        const res = await customerCatalogService.discoverEligibleHelpers(
          {
            categoryId,
            taskId,
            latitude: serviceLocation.latitude,
            longitude: serviceLocation.longitude,
            page: targetPage,
            size: 20,
            ...(scheduledAt ? { scheduledAt, durationHours: searchHours } : {}),
          },
          { signal: controller.signal }
        );
        if (reqId !== helperRequestIdRef.current) return;

        setHelpersPage(res.page);
        setHasMoreHelpers(!res.last);
        setEligibleHelpersContextKey(requestContextKey);

        if (targetPage === 0) {
          setEligibleHelpers(res.content);
          const prev = selectedHelperRef.current;
          if (prev) {
            const match = res.content.find((h) => h.helperId === prev.helperId);
            if (match && isHelperSelectable(match, isScheduledSearch)) {
              setSelectedHelper(match);
            } else if (match) {
              setSelectedHelper(null);
              setSelectedHelperContextKey(null);
              setSelectionMode('NEEDS_RESELECTION');
              setHelperClearedNotice(
                `${prev.displayName} is no longer available for direct booking. Please choose another helper or select "Find a helper for me".`
              );
            } else {
              setSelectedHelper(null);
              setSelectedHelperContextKey(null);
              setSelectionMode('NEEDS_RESELECTION');
              setHelperClearedNotice(
                `Could not confirm ${prev.displayName}'s availability on the refreshed list. Please reselect a helper or choose "Find a helper for me".`
              );
            }
          }
        } else {
          setEligibleHelpers((prev) => {
            const seen = new Set(prev.map((h) => h.helperId));
            return [...prev, ...res.content.filter((h) => !seen.has(h.helperId))];
          });
        }
      } catch (error) {
        if (controller.signal.aborted || reqId !== helperRequestIdRef.current) return;
        const msg = parseApiError(error).userMessage;
        if (mode === 'more') {
          setLoadMoreHelpersError(msg);
        } else {
          setHelpersError(msg);
        }
      } finally {
        if (loadingMoreHelpersRef.current === reqId) {
          loadingMoreHelpersRef.current = null;
        }
        if (reqId === helperRequestIdRef.current) {
          setIsLoadingHelpers(false);
          setIsLoadingMoreHelpers(false);
        }
      }
    },
    [categoryId, taskId, serviceLocation, isScheduledSearch, scheduledAt, searchHours, whenKey]
  );

  useEffect(() => {
    let effectActive = true;
    void Promise.resolve().then(() => {
      if (!effectActive) return;
      setEligibleHelpers([]);
      setEligibleHelpersContextKey(null);
      setHelpersPage(0);
      setHasMoreHelpers(false);
      setHelpersError('');
      setLoadMoreHelpersError('');
      setIsLoadingHelpers(false);
      setIsLoadingMoreHelpers(false);
      if (selectedHelperRef.current) {
        setSelectedHelper(null);
        setSelectedHelperContextKey(null);
        setSelectionMode('NEEDS_RESELECTION');
        setHelperClearedNotice(
          'Service, location or time changed. Please choose an eligible helper or select "Find a helper for me".'
        );
      }
      void loadEligibleHelpers(0, 'initial');
    });
    return () => {
      effectActive = false;
      helperAbortRef.current?.abort();
      helperMoreAbortRef.current?.abort();
      helperRequestIdRef.current += 1;
      loadingMoreHelpersRef.current = null;
    };
  }, [loadEligibleHelpers]);

  useEffect(() => {
    const requestId = ++bannerRequestIdRef.current;
    void Promise.resolve().then(() => {
      if (requestId !== bannerRequestIdRef.current) return;
      setBannerState({ status: 'LOADING' });
      void customerCatalogService
        .listPromotionalBanners('SERVICE_DETAILS')
        .then((items) => {
          if (requestId !== bannerRequestIdRef.current) return;
          setBannerState({ status: 'READY', items });
        })
        .catch(() => {
          if (requestId !== bannerRequestIdRef.current) return;
          setBannerState({ status: 'READY', items: [] });
        });
    });
  }, []);

  const handleBannerAction = useCallback(
    (action: PromotionAction) => {
      if (action.type === 'OFFER' && loadState.status === 'success') {
        router.push({
          pathname: '/customer/booking',
          params: {
            categoryId: String(loadState.category.id),
            taskId: String(loadState.task.id),
            offerId: action.offerId,
          },
        });
      }
    },
    [loadState]
  );

  useEffect(() => {
    let isActive = true;

    const loadDetails = async () => {
      try {
        if (
          !Number.isSafeInteger(categoryId) ||
          categoryId <= 0 ||
          !Number.isSafeInteger(taskId) ||
          taskId <= 0
        ) {
          throw new Error('Invalid service selection.');
        }

        const [categories, tasks, config] =
          await Promise.all([
            customerCatalogService.listCategories(),

            customerCatalogService.listCategoryTasks(
              categoryId
            ),

            customerCatalogService
              .getCategoryFormConfig(categoryId)
              .catch(() => null),
          ]);

        if (!isActive) return;

        const category = categories.find(
          (item) =>
            item.id === categoryId && item.active
        );

        const task = getActiveCategoryTasks(
          tasks,
          categoryId
        ).find((item) => item.id === taskId);

        if (!category || !task) {
          setLoadState({
            status: 'error',
            message:
              'This service is currently unavailable.',
          });

          return;
        }

        setLoadState({
          status: 'success',
          category,
          task,
          config,
        });
      } catch (error) {
        if (!isActive) return;

        setLoadState({
          status: 'error',
          message: parseApiError(error).userMessage,
        });
      }
    };

    const timeoutId = setTimeout(() => {
      setLoadState({ status: 'loading' });
      void loadDetails();
    }, 0);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [categoryId, taskId, retryCount]);

  const handleBack = () => {
    releaseNavigationFocus();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/(tabs)');
    }
  };

  const handleRetry = () => {
    setLoadState({ status: 'loading' });
    setRetryCount((previous) => previous + 1);
  };

  const handleContinue = () => {
    if (loadState.status !== 'success') return;
    if (selectionMode === 'NEEDS_RESELECTION') return;

    if (
      selectionMode === 'DIRECT' &&
      (isLoadingHelpers ||
        Boolean(helpersError) ||
        !selectedHelper ||
        !isHelperSelectable(selectedHelper, isScheduledSearch) ||
        (isScheduledSearch &&
          !getChosenScheduleIso(scheduledDate, scheduledTime, Date.now(), scheduleWindow)) ||
        !currentContextKey ||
        eligibleHelpersContextKey !== currentContextKey ||
        selectedHelperContextKey !== currentContextKey)
    ) {
      setSelectedHelper(null);
      setSelectedHelperContextKey(null);
      setSelectionMode('NEEDS_RESELECTION');
      setHelperClearedNotice(
        'Selected helper eligibility could not be confirmed for the current service and location. Please choose another helper or select "Find a helper for me".'
      );
      return;
    }

    const { category, task } = loadState;

    releaseNavigationFocus();

    router.push({
      pathname: '/customer/booking',
      params: {
        categoryId: String(category.id),
        categoryName: category.name,
        taskId: String(task.id),
        ...(serviceLocation
          ? {
              addressText: serviceLocation.addressText,
              latitude: String(serviceLocation.latitude),
              longitude: String(serviceLocation.longitude),
            }
          : {}),
        ...(isScheduledSearch
          ? { bookingType: 'SCHEDULE', scheduledDate, scheduledTime }
          : {}),
        ...(selectionMode === 'DIRECT' && selectedHelper
          ? {
              assignmentMode: 'DIRECT',
              selectedHelperId: String(selectedHelper.helperId),
              selectedHelperName: selectedHelper.displayName,
            }
          : {}),
      },
    });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable
        style={styles.backButton}
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons
          name="chevron-back"
          size={24}
          color={COLORS.primary}
        />
      </Pressable>

      <Text
        style={styles.headerTitle}
        accessibilityRole="header"
      >
        Service details
      </Text>
    </View>
  );

  if (loadState.status === 'loading') {
    return (
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom']}
      >
        <StatusBar style="dark" />

        {renderHeader()}

        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.stateText}>
            Loading service details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loadState.status === 'error') {
    return (
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom']}
      >
        <StatusBar style="dark" />

        {renderHeader()}

        <View style={styles.stateContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color="#151629"
          />

          <Text style={styles.stateTitle}>
            Unable to load service
          </Text>

          <Text style={styles.stateText}>
            {loadState.message}
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={handleRetry}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>
              Try again
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const { category, task, config } = loadState;

  const categoryName = category.name
    .toLowerCase()
    .includes('emerg')
    ? 'Instant Help by MyDosth'
    : category.name;

  const localImage =
    getCustomerServicePhoto(task.name) ??
    getCustomerServicePhoto(category.name);

  const hourlyRate = config?.hourlyRate;

  const hasHourlyRate =
    typeof hourlyRate === 'number' &&
    Number.isFinite(hourlyRate) &&
    hourlyRate > 0;

  const minimumHours = config?.minimumHours;

  const hasMinimumHours =
    typeof minimumHours === 'number' &&
    Number.isFinite(minimumHours) &&
    minimumHours > 0;

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      {renderHeader()}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {bannerState.status === 'READY' && bannerState.items.length === 0 ? null : (
          <PromotionalCarousel
            state={bannerState}
            placement="SERVICE_DETAILS"
            onAction={handleBannerAction}
          />
        )}
        <View style={styles.heroCard}>
          <View style={[styles.imageContainer, { aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden' }]}>
            <CatalogServiceImage
              imageUrl={task.imageUrl ?? category.imageUrl}
              style={{ width: '100%', height: '100%' }}
              fallback={
                localImage ? (
                  <Image
                    source={localImage}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                    accessible={false}
                  />
                ) : (
                  <Ionicons
                    name="briefcase-outline"
                    size={64}
                    color="#151629"
                  />
                )
              }
            />
          </View>

          <Text style={styles.categoryLabel}>
            {categoryName}
          </Text>

          <Text
            style={styles.serviceName}
            accessibilityRole="header"
          >
            {task.name}
          </Text>

          {task.description?.trim() ? (
            <CollapsibleDescription
              key={`${category.id}-${task.id}`}
              text={task.description}
            />
          ) : null}
        </View>

        <InformationSection
          title="What's included"
          items={task.inclusions}
          included
        />

        <InformationSection
          title="What's not included"
          items={task.exclusions}
          included={false}
        />

        <View style={styles.card}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Pricing information
          </Text>

          {hasHourlyRate ? (
            <>
              <Text style={styles.secondaryText}>
                Current category hourly rate
              </Text>

              <Text style={styles.priceText}>
                ₹{hourlyRate}/hour
              </Text>
            </>
          ) : (
            <Text style={styles.secondaryText}>
              Pricing information is currently unavailable.
            </Text>
          )}

          {hasMinimumHours ? (
            <View style={styles.informationRow}>
              <Ionicons
                name="time-outline"
                size={21}
                color={COLORS.primary}
              />

              <Text style={styles.informationText}>
                Category minimum duration: {minimumHours}{' '}
                {minimumHours === 1 ? 'hour' : 'hours'}
              </Text>
            </View>
          ) : null}

          <Text style={styles.secondaryText}>
            Review the booking estimate before confirming
            your service.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Choose your helper (optional)
            </Text>
            <Pressable onPress={() => setAddressModalVisible(true)}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#151629' }}>
                {serviceLocation ? 'Change address' : 'Select address'}
              </Text>
            </Pressable>
          </View>

          {serviceLocation ? (
            <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginBottom: 8 }} numberOfLines={1}>
              Location: {serviceLocation.addressText}
            </Text>
          ) : null}

          {helperClearedNotice ? (
            <Text style={{ fontSize: 12, color: COLORS.error, marginBottom: 8 }}>
              {helperClearedNotice}
            </Text>
          ) : null}

          <Pressable
            onPress={() => {
              setSelectedHelper(null);
              setSelectionMode('AUTO');
              setHelperClearedNotice('');
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: selectionMode === 'AUTO' ? '#FFC619' : '#E2E4EC',
              backgroundColor: selectionMode === 'AUTO' ? '#FFF2C2' : '#FFFFFF',
              marginBottom: 8,
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: selectionMode === 'AUTO' }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>
                Find a helper for me
              </Text>
              <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                Automatically match with the best available helper
              </Text>
            </View>
            <Ionicons
              name={selectionMode === 'AUTO' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={selectionMode === 'AUTO' ? '#FFC619' : COLORS.textSecondary}
            />
          </Pressable>

          {canSchedule ? (
            <ScheduleFields
              mode={helperWhen}
              date={scheduledDate}
              time={scheduledTime}
              nowMs={clockMs}
              window={scheduleWindow}
              onModeChange={setHelperWhen}
              onDateChange={setScheduledDate}
              onTimeChange={setScheduledTime}
            />
          ) : null}

          {isScheduledSearch && !scheduledAt ? (
            <Text style={styles.secondaryText}>
              Choose a date and time to see who can be booked then.
            </Text>
          ) : !serviceLocation ? (
            <Text style={styles.secondaryText}>
              Select a service address to see helpers available in your area.
            </Text>
          ) : isLoadingHelpers ? (
            <View style={{ paddingVertical: 12, alignItems: 'center', gap: 6 }}>
              <ActivityIndicator size="small" color="#151629" />
              <Text style={styles.secondaryText}>Finding eligible helpers...</Text>
            </View>
          ) : helpersError ? (
            <View style={{ gap: 8, paddingVertical: 8 }}>
              <Text style={{ fontSize: 13, color: COLORS.error }}>{helpersError}</Text>
              <Pressable onPress={() => void loadEligibleHelpers(0, 'initial')}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#151629' }}>Retry</Text>
              </Pressable>
            </View>
          ) : eligibleHelpersContextKey !== currentContextKey || eligibleHelpers.length === 0 ? (
            <Text style={styles.secondaryText}>
              {isScheduledSearch
                ? 'No helper can be booked for that time. Try another time or continue with automatic matching.'
                : 'No specific helpers are available right now. You can still continue with automatic matching.'}
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {eligibleHelpers.map((helper) => {
                const isSelectable = isHelperSelectable(helper, isScheduledSearch);
                const isSelected =
                  selectionMode === 'DIRECT' && selectedHelper?.helperId === helper.helperId;
                const distLabel =
                  helper.approximateDistanceMeters != null
                    ? helper.approximateDistanceMeters >= 1000
                      ? `${(helper.approximateDistanceMeters / 1000).toFixed(1)} km away`
                      : `${Math.round(helper.approximateDistanceMeters)} m away`
                    : null;
                return (
                  <Pressable
                    key={helper.helperId}
                    disabled={!isSelectable}
                    onPress={() => {
                      if (!isSelectable) return;
                      setSelectedHelper(helper);
                      setSelectedHelperContextKey(currentContextKey);
                      setSelectionMode('DIRECT');
                      setHelperClearedNotice('');
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      padding: 10,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: isSelected ? '#FFC619' : '#E2E4EC',
                      backgroundColor: isSelected ? '#FFF2C2' : '#FFFFFF',
                      opacity: isSelectable ? 1 : 0.5,
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected, disabled: !isSelectable }}
                  >
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        overflow: 'hidden',
                        backgroundColor: '#F1F2F6',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CatalogServiceImage
                        imageUrl={helper.profilePictureUrl}
                        style={{ width: 42, height: 42 }}
                        fallback={<Ionicons name="person" size={20} color="#151629" />}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>
                        {helper.displayName}
                      </Text>
                      <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                        {helper.rating != null
                          ? `★ ${helper.rating.toFixed(1)} (${helper.reviewCount})`
                          : 'New helper'}
                        {distLabel ? ` · ${distLabel}` : ''}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '600',
                          color: isSelectable ? '#15803D' : COLORS.textSecondary,
                        }}
                      >
                        {!isSelectable
                          ? 'Unavailable for direct booking'
                          : isScheduledSearch
                            ? 'Can be booked for your time'
                            : 'Available Now'}
                      </Text>
                    </View>
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? '#FFC619' : COLORS.textSecondary}
                    />
                  </Pressable>
                );
              })}
              {loadMoreHelpersError ? (
                <Text style={{ fontSize: 12, color: COLORS.error, textAlign: 'center' }}>
                  {loadMoreHelpersError}
                </Text>
              ) : null}
              {hasMoreHelpers ? (
                <Pressable
                  onPress={() => void loadEligibleHelpers(helpersPage + 1, 'more')}
                  disabled={isLoadingMoreHelpers}
                  style={{ paddingVertical: 8, alignItems: 'center' }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#151629' }}>
                    {isLoadingMoreHelpers ? 'Loading...' : loadMoreHelpersError ? 'Retry load more' : 'Load more'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerContent}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: '#FFC619', borderRadius: 12 },
              (pressed || selectionMode === 'NEEDS_RESELECTION') && styles.buttonPressed,
            ]}
            disabled={selectionMode === 'NEEDS_RESELECTION'}
            onPress={handleContinue}
            accessibilityRole="button"
            accessibilityLabel="Continue to booking"
          >
            <Text style={[styles.primaryButtonText, { color: '#151629' }]}>
              Continue to booking
            </Text>
          </Pressable>
        </View>
      </View>

      <CustomerAddressModal
        visible={addressModalVisible}
        addresses={savedAddresses}
        selectedAddressId={selectedAddressId}
        onClose={() => setAddressModalVisible(false)}
        onAddressSaved={(saved) => {
          setSavedAddresses((prev) => {
            const exists = prev.some((a) => a.id === saved.id);
            return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev];
          });
          setSelectedAddressId(saved.id);
          setServiceLocation({
            addressText: `${saved.addressLine1}, ${saved.city} ${saved.postalCode}`,
            latitude: saved.latitude,
            longitude: saved.longitude,
          });
          setSelectedHelper(null);
          setSelectedHelperContextKey(null);
          if (selectionMode !== 'AUTO') {
            setSelectionMode('NEEDS_RESELECTION');
            setHelperClearedNotice(
              'Service address changed. Please choose an eligible helper or select "Find a helper for me".'
            );
          } else {
            setHelperClearedNotice('');
          }
          setAddressModalVisible(false);
        }}
        onAddressDeleted={(deletedId) => {
          setSavedAddresses((prev) => prev.filter((a) => a.id !== deletedId));
          if (selectedAddressId === deletedId) {
            setSelectedAddressId(null);
            setServiceLocation(null);
            setSelectedHelper(null);
            setSelectedHelperContextKey(null);
            if (selectionMode !== 'AUTO') {
              setSelectionMode('NEEDS_RESELECTION');
              setHelperClearedNotice(
                'Service address was removed. Please select an address and reselect a helper or choose "Find a helper for me".'
              );
            } else {
              setHelperClearedNotice('');
            }
          }
        }}
        onAddressSelected={(addr) => {
          setSelectedAddressId(addr.id);
          setServiceLocation({
            addressText: `${addr.addressLine1}, ${addr.city} ${addr.postalCode}`,
            latitude: addr.latitude,
            longitude: addr.longitude,
          });
          setSelectedHelper(null);
          setSelectedHelperContextKey(null);
          if (selectionMode !== 'AUTO') {
            setSelectionMode('NEEDS_RESELECTION');
            setHelperClearedNotice(
              'Service address changed. Please choose an eligible helper or select "Find a helper for me".'
            );
          } else {
            setHelperClearedNotice('');
          }
          setAddressModalVisible(false);
        }}
      />
    </SafeAreaView>
  );
}