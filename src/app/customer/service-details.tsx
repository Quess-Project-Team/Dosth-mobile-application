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
import PromotionalCarousel from '../../components/customer/promotions/PromotionalCarousel';
import type {
  PromotionAction,
  PromotionalBannerState,
} from '../../types/dynamicPromotions';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { styles } from '../../styles/customer/serviceDetails.styles';
import { COLORS } from '../../constants/theme';
import { getServiceImage } from '../../constants/serviceImages';
import { customerCatalogService } from '../../services/customerCatalogService';
import { getActiveCategoryTasks } from '../../utils/catalogOrdering';
import { parseApiError } from '../../utils/apiError';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import CatalogServiceImage from '../../components/customer/home/CatalogServiceImage';

import type {
  CategoryTask,
  ServiceCategory,
  CategoryFormConfig,
} from '../../types/customer';

type ServiceDetailsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      category: ServiceCategory;
      task: CategoryTask;
      config: CategoryFormConfig | null;
    };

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

    const { category, task } = loadState;

    releaseNavigationFocus();

    router.push({
      pathname: '/customer/booking',
      params: {
        categoryId: String(category.id),
        categoryName: category.name,
        taskId: String(task.id),

        ...(params.addressText
          ? { addressText: params.addressText }
          : {}),

        ...(params.latitude !== undefined
          ? { latitude: params.latitude }
          : {}),

        ...(params.longitude !== undefined
          ? { longitude: params.longitude }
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
            color={COLORS.primary}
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
    getServiceImage(task.name) ??
    getServiceImage(category.name);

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
          <View style={styles.imageContainer}>
            <CatalogServiceImage
              imageUrl={task.imageUrl ?? category.imageUrl}
              style={styles.serviceImage}
              fallback={
                localImage ? (
                  <Image
                    source={localImage}
                    style={styles.serviceImage}
                    resizeMode="contain"
                    accessible={false}
                  />
                ) : (
                  <Ionicons
                    name="briefcase-outline"
                    size={64}
                    color={COLORS.primary}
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
            <Text style={styles.description}>
              {task.description}
            </Text>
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
              pressed && styles.buttonPressed,
            ]}
            onPress={handleContinue}
            accessibilityRole="button"
            accessibilityLabel="Continue to booking"
          >
            <Text style={styles.primaryButtonText}>
              Continue to booking
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}