import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sortCategoryTasks } from '../../utils/catalogOrdering';
import { styles } from '../../styles/customer/customerBooking.styles';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../components/common/AppButton';
import { customerCatalogService } from '../../services/customerCatalogService';
import { customerProfileService } from '../../services/customerProfileService';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  BookingEstimateResponse,
  CategoryFormConfig,
  CategoryTask,
  CustomerAddress,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

type BookingType = 'NOW' | 'SCHEDULE';

const MAX_HOURS = 12;

export default function CustomerBookingScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string;
    categoryName?: string;
    taskId?: string;
    addressText?: string;
    latitude?: string;
    longitude?: string;
  }>();

  const [categoryId, setCategoryId] = useState<number | null>(
    params.categoryId ? Number(params.categoryId) : null
  );
  const [categoryName, setCategoryName] = useState<string>(params.categoryName || 'Service');
  const [formConfig, setFormConfig] = useState<CategoryFormConfig | null>(null);
  const [tasks, setTasks] = useState<CategoryTask[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const hasAppliedInitialTask = useRef(false);
  const estimateRequestId = useRef(0);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);

  const [bookingType, setBookingType] = useState<BookingType>('NOW');
  const [serviceAddress, setServiceAddress] = useState(params.addressText || '');
  const [latitude, setLatitude] = useState(params.latitude || '17.4483');
  const [longitude, setLongitude] = useState(params.longitude || '78.3915');
  const [bookingInstructions, setBookingInstructions] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  const [estimate, setEstimate] = useState<BookingEstimateResponse | null>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');

  const minHours = formConfig ? Math.max(1, Number(formConfig.minimumHours) || 1) : 1;

  const loadBookingSetup = useCallback(async () => {
    setIsLoadingConfig(true);
    setLoadError('');

    try {
      let resolvedCategoryId = categoryId;
      if (!resolvedCategoryId) {
        const categories = await customerCatalogService.listCategories();
        const firstActive = categories.find((c) => c.active);
        if (!firstActive) {
          setLoadError('No active service categories found.');
          return;
        }
        resolvedCategoryId = firstActive.id;
        setCategoryId(firstActive.id);
        setCategoryName(firstActive.name);
      }

      const [config, categoryTasks, addresses] = await Promise.all([
        customerCatalogService.getCategoryFormConfig(resolvedCategoryId),
        customerCatalogService.listCategoryTasks(resolvedCategoryId),
        customerProfileService.listAddresses().catch(() => [] as CustomerAddress[]),
      ]);

      setFormConfig(config);
      setCategoryName(config.categoryName);
      const activeTasks = sortCategoryTasks(
        categoryTasks.filter(
          (task) =>
            task.active &&
            task.categoryId === resolvedCategoryId
        )
      );
      setTasks(activeTasks);

      const requestedTaskId = Number(params.taskId);
      const shouldApplyInitialTask = !hasAppliedInitialTask.current;

      hasAppliedInitialTask.current = true;

      setSelectedTaskIds((previous) => {
        const validSelections = previous.filter((id) =>
          activeTasks.some((task) => task.id === id)
        );

        if (
          shouldApplyInitialTask &&
          validSelections.length === 0 &&
          Number.isSafeInteger(requestedTaskId) &&
          requestedTaskId > 0 &&
          activeTasks.some((task) => task.id === requestedTaskId)
        ) {
          return [requestedTaskId];
        }

        return validSelections;
      });

      setSavedAddresses(addresses);

      const initialHours = Math.max(2, Math.ceil(Number(config.minimumHours) || 1));
      setEstimatedHours(initialHours);

      if (!params.addressText && addresses.length > 0) {
        const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
        setServiceAddress(`${defaultAddr.addressLine1}, ${defaultAddr.city} ${defaultAddr.postalCode}`);
        setLatitude(String(defaultAddr.latitude));
        setLongitude(String(defaultAddr.longitude));
      }
    } catch (error) {
      setLoadError(parseApiError(error).userMessage);
    } finally {
      setIsLoadingConfig(false);
    }
  }, [categoryId, params.addressText, params.taskId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadBookingSetup();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadBookingSetup]);

  const fetchEstimate = useCallback(async () => {
    const requestId = ++estimateRequestId.current;
    if (!categoryId || isLoadingConfig || loadError) {
      setIsEstimating(false);
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setIsEstimating(false);
      return;
    }

    setIsEstimating(true);

    try {
      const response = await customerBookingService.estimatePrice({
        categoryId,
        taskIds: selectedTaskIds,
        latitude: lat,
        longitude: lng,
        addressText: serviceAddress.trim() || undefined,
        estimatedHours,
      });

      if (requestId === estimateRequestId.current) {
        setEstimate(response);
      }
    } catch {
      // Keep previous estimate if transient estimation fails
    } finally {
      if (requestId === estimateRequestId.current) {
        setIsEstimating(false);
      }
    }
  }, [
    categoryId,
    selectedTaskIds,
    latitude,
    longitude,
    serviceAddress,
    estimatedHours,
    isLoadingConfig,
    loadError,
  ]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchEstimate();
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      estimateRequestId.current += 1;
    };
  }, [fetchEstimate]);

  const toggleTask = (taskId: number) => {
    setSelectedTaskIds((current) =>
      current.includes(taskId)
        ? current.filter((item) => item !== taskId)
        : [...current, taskId]
    );
  };

  const changeHours = (amount: number) => {
    setEstimatedHours((current) =>
      Math.min(MAX_HOURS, Math.max(minHours, current + amount))
    );
  };

  const getScheduledIso = (): string | null => {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(scheduledDate.trim());
    const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(scheduledTime.trim());
    if (!dateMatch || !timeMatch) return null;

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);

    const requested = new Date(year, month - 1, day, hours, minutes);
    if (
      requested.getFullYear() !== year ||
      requested.getMonth() !== month - 1 ||
      requested.getDate() !== day ||
      requested.getHours() !== hours ||
      requested.getMinutes() !== minutes ||
      requested.getTime() <= Date.now()
    ) {
      return null;
    }

    return requested.toISOString();
  };

  const selectSavedAddress = (addr: CustomerAddress) => {
    setServiceAddress(`${addr.addressLine1}, ${addr.city} ${addr.postalCode}`);
    setLatitude(String(addr.latitude));
    setLongitude(String(addr.longitude));
    if (addr.bookingInstructions) {
      setBookingInstructions(addr.bookingInstructions);
    }
  };

  const handleConfirmBooking = async () => {
    if (
      isSubmitting ||
      !categoryId ||
      isLoadingConfig ||
      loadError
    ) return;

    if (!serviceAddress.trim()) {
      platformAlert.show(
        'Address required',
        'Please enter your service address.'
      );
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      platformAlert.show(
        'Invalid coordinates',
        'Please enter valid latitude and longitude.'
      );
      return;
    }

    let scheduledAtIso: string | undefined;

    if (bookingType === 'SCHEDULE') {
      const iso = getScheduledIso();

      if (!iso) {
        platformAlert.show(
          'Invalid schedule',
          'Enter a valid future date (YYYY-MM-DD) and time (HH:mm).'
        );
        return;
      }

      scheduledAtIso = iso;
    }

    setIsSubmitting(true);

    try {
      const locationValidation =
        await customerCatalogService.validateLocation({
          latitude: lat,
          longitude: lng,
          addressText: serviceAddress.trim(),
        });

      if (!locationValidation.serviceable) {
        platformAlert.show(
          'Location Outside Service Area',
          locationValidation.message ||
          'DOSTH service is not available at this location.'
        );
        return;
      }

      const created = await customerBookingService.createBooking({
        categoryId,
        taskIds:
          selectedTaskIds.length > 0
            ? selectedTaskIds
            : undefined,
        addressText: serviceAddress.trim(),
        latitude: lat,
        longitude: lng,
        ...(scheduledAtIso
          ? { scheduledAt: scheduledAtIso }
          : {}),
        estimatedHours,
        ...(bookingInstructions.trim()
          ? { bookingInstructions: bookingInstructions.trim() }
          : {}),
      });

      releaseNavigationFocus();

      router.push({
        pathname: '/customer/finding-helper',
        params: {
          bookingId: String(created.id),
          service: created.categoryName,
          bookingType: created.bookingType,
          address: created.addressText,
          estimatedHours: String(created.estimatedHours),
          estimatedTotal: String(created.estimateAmount),
        },
      });
    } catch (error) {
      platformAlert.show(
        'Booking Failed',
        parseApiError(error).userMessage
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingConfig) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={localStyles.loadingText}>Loading booking options...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <Text style={localStyles.errorText}>{loadError}</Text>
          <AppButton title="Retry" onPress={() => void loadBookingSetup()} />
        </View>
      </SafeAreaView>
    );
  }

  const hourlyRate = estimate?.hourlyRate ?? formConfig?.hourlyRate ?? 0;
  const totalEstimate = estimate?.totalEstimate ?? hourlyRate * estimatedHours;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color="#392276" />
        </Pressable>

        <Text style={styles.headerTitle}>{categoryName}</Text>

        {categoryId ? (
          <Pressable
            style={localStyles.browseLink}
            onPress={() => {
              releaseNavigationFocus();
              router.push({
                pathname: '/customer/cleaning-helpers',
                params: { categoryId: String(categoryId), categoryName },
              });
            }}
          >
            <Text style={localStyles.browseLinkText}>Helpers</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {tasks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What needs doing</Text>
            <View style={styles.taskGrid}>
              {tasks.map((task) => {
                const selected = selectedTaskIds.includes(task.id);
                return (
                  <Pressable
                    key={task.id}
                    onPress={() => toggleTask(task.id)}
                    style={[styles.taskChip, selected && styles.selectedTaskChip]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                  >
                    <Text
                      style={[
                        styles.taskChipText,
                        selected && styles.selectedTaskChipText,
                      ]}
                    >
                      {task.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When</Text>
          <View style={styles.bookingTypeRow}>
            <Pressable
              style={[
                styles.bookingTypeButton,
                bookingType === 'NOW' && styles.bookingTypeSelected,
              ]}
              onPress={() => setBookingType('NOW')}
              accessibilityRole="radio"
              accessibilityState={{ checked: bookingType === 'NOW' }}
            >
              <Text
                style={[
                  styles.bookingTypeText,
                  bookingType === 'NOW' && styles.bookingTypeTextSelected,
                ]}
              >
                Now
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.bookingTypeButton,
                bookingType === 'SCHEDULE' && styles.bookingTypeSelected,
              ]}
              onPress={() => setBookingType('SCHEDULE')}
              accessibilityRole="radio"
              accessibilityState={{ checked: bookingType === 'SCHEDULE' }}
            >
              <Text
                style={[
                  styles.bookingTypeText,
                  bookingType === 'SCHEDULE' && styles.bookingTypeTextSelected,
                ]}
              >
                Schedule
              </Text>
            </Pressable>
          </View>

          {bookingType === 'SCHEDULE' && (
            <View style={styles.scheduleFields}>
              <TextInput
                style={styles.scheduleInput}
                placeholder="Date: YYYY-MM-DD"
                placeholderTextColor={COLORS.textSecondary}
                value={scheduledDate}
                onChangeText={setScheduledDate}
              />
              <TextInput
                style={styles.scheduleInput}
                placeholder="Time: HH:mm"
                placeholderTextColor={COLORS.textSecondary}
                value={scheduledTime}
                onChangeText={setScheduledTime}
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Where</Text>

          {savedAddresses.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={localStyles.savedAddressScroll}
            >
              {savedAddresses.map((addr) => (
                <Pressable
                  key={addr.id}
                  style={localStyles.savedAddressChip}
                  onPress={() => selectSavedAddress(addr)}
                >
                  <Text style={localStyles.savedAddressLabel}>{addr.label}</Text>
                  <Text style={localStyles.savedAddressText} numberOfLines={1}>
                    {addr.addressLine1}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <TextInput
            style={styles.addressInput}
            value={serviceAddress}
            onChangeText={setServiceAddress}
            placeholder="House, street, floor and landmark"
            placeholderTextColor={COLORS.textSecondary}
            multiline
          />

          {false && (
            <View style={localStyles.coordRow}>
              <TextInput
                style={localStyles.coordInput}
                value={latitude}
                onChangeText={setLatitude}
                placeholder="Latitude"
                keyboardType="numeric"
              />
              <TextInput
                style={localStyles.coordInput}
                value={longitude}
                onChangeText={setLongitude}
                placeholder="Longitude"
                keyboardType="numeric"
              />
            </View>
          )}

          <TextInput
            style={localStyles.instructionsInput}
            value={bookingInstructions}
            onChangeText={setBookingInstructions}
            placeholder="Optional instructions for helper"
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        <View style={styles.hoursSection}>
          <View style={styles.hoursDescription}>
            <Text style={styles.sectionTitle}>Estimated hours</Text>
            <Text style={styles.hoursSubtitle}>You pay for time worked.</Text>
          </View>

          <View style={styles.hoursControl}>
            <Pressable
              style={styles.hoursButton}
              onPress={() => changeHours(-1)}
              disabled={estimatedHours <= minHours}
            >
              <Ionicons name="remove" size={20} color={COLORS.text} />
            </Pressable>

            <Text style={styles.hoursValue}>{estimatedHours}</Text>

            <Pressable
              style={styles.hoursButton}
              onPress={() => changeHours(1)}
              disabled={estimatedHours >= MAX_HOURS}
            >
              <Ionicons name="add" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.estimateCard}>
          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>Rate</Text>
            <Text style={styles.estimateValue}>₹{hourlyRate} / hour</Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>Minimum hours</Text>
            <Text style={styles.estimateValue}>{minHours} hr</Text>
          </View>

          {estimate && (
            <>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Base price</Text>
                <Text style={styles.estimateValue}>₹{estimate.basePrice}</Text>
              </View>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Platform & tax est.</Text>
                <Text style={styles.estimateValue}>
                  ₹{(Number(estimate.feeAmount) + Number(estimate.taxAmount)).toFixed(2)}
                </Text>
              </View>
            </>
          )}

          <View style={styles.estimateDivider} />

          <View style={styles.estimateRow}>
            <Text style={styles.totalLabel}>Estimated total</Text>
            <Text style={styles.totalAmount}>
              {isEstimating ? '...' : `₹${totalEstimate}`}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          title="Confirm and find helper"
          onPress={() => void handleConfirmBooking()}
          variant="primary"
          size="medium"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.confirmButton}
        />
      </View>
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
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
  },
  browseLink: {
    marginLeft: 'auto',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  browseLinkText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  savedAddressScroll: {
    marginBottom: SPACING.sm,
  },
  savedAddressChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    marginRight: SPACING.sm,
    maxWidth: 180,
  },
  savedAddressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  savedAddressText: {
    fontSize: 12,
    color: COLORS.text,
  },
  coordRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  coordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
  },
  instructionsInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
  },
});
