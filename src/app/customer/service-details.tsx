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
  ServiceCategory,
} from '../../types/customer';
import { getActiveCategoryTasks } from '../../utils/catalogOrdering';
import { parseApiError } from '../../utils/apiError';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import CatalogServiceImage from '../../components/customer/home/CatalogServiceImage';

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
  const [, setSavedAddresses] = useState<CustomerAddress[]>([]);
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


  const loadServiceDetailBanners = useCallback(async () => {
    const requestId = ++bannerRequestIdRef.current;
    setBannerState({ status: 'LOADING' });
    try {
      const items = await customerCatalogService.listPromotionalBanners('SERVICE_DETAILS');
      if (requestId !== bannerRequestIdRef.current) return;
      setBannerState({ status: 'READY', items });
    } catch {
      if (requestId !== bannerRequestIdRef.current) return;
      setBannerState({
        status: 'ERROR',
        message: 'Unable to load service promotions.',
      });
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadServiceDetailBanners);
    return () => {
      bannerRequestIdRef.current += 1;
    };
  }, [loadServiceDetailBanners]);

  const handleBannerAction = useCallback(
    (action: PromotionAction) => {
      if (action.type === 'CATEGORY') {
        router.push({
          pathname: '/customer/(tabs)',
          params: { categoryId: String(action.categoryId) },
        });
        return;
      }
      if (action.type === 'SERVICE') {
        router.push({
          pathname: '/customer/service-details',
          params: {
            categoryId: String(action.categoryId),
            taskId: String(action.taskId),
          },
        });
        return;
      }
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
            onRetry={() => void loadServiceDetailBanners()}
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
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerContent}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: '#FFC619', borderRadius: 12 },
              pressed && styles.buttonPressed,
            ]}
            onPress={handleContinue}
            accessibilityRole='button'
            accessibilityLabel='Continue to booking'
          >
            <Text style={[styles.primaryButtonText, { color: '#151629' }]}>
              Continue to booking
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
