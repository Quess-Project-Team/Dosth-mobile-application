import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getActiveCategoryTasks } from '../../utils/catalogOrdering';
import { resolveTaskSelection } from '../../utils/catalogTaskSelection';
import { parseBookingCoordinates } from '../../utils/bookingCoordinates';
import { styles } from '../../styles/customer/customerBooking.styles';
import {
  formatDuration,
  getDirectScheduledErrorMessage,
  getScheduledErrorMessage,
  getScheduleTimeError,
  getScheduleWindow,
  isHelperSelectable,
} from '../../utils/scheduledFulfilment';
import { useBookingHelperDiscovery } from '../../hooks/useBookingHelperDiscovery';
import {
  BookingHelperSection,
  type HelperSelectionMode,
} from '../../components/customer/booking/BookingHelperSection';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import {
  ActivityIndicator,
  Platform,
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
import { ScheduleDateTimeSelector } from '../../components/customer/booking/ScheduleDateTimeSelector';

import AppButton from '../../components/common/AppButton';
import { customerCatalogService } from '../../services/customerCatalogService';
import { customerProfileService } from '../../services/customerProfileService';
import { customerBookingService } from '../../services/customerBookingService';
import type {
  BookingEstimateResponse,
  CategoryFormConfig,
  CustomerAddress,
} from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import CustomerAddressModal from '../../components/customer/address';
import DynamicBookingForm from '../../components/customer/booking/DynamicBookingForm';
import { DynamicQuoteStatus } from '../../components/customer/booking/DynamicQuoteStatus';
import { PromotionalCarousel } from '../../components/customer/promotions/PromotionalCarousel';
import { BookingOfferSelector } from '../../components/customer/promotions/BookingOfferSelector';
import type {
  BookingOffersState,
  PromotionAction,
  PromotionalBannerState,
} from '../../types/dynamicPromotions';
import type {
  DynamicBookingDraft,
  DynamicBookingErrors,
  ServiceBookingConfig,
} from '../../types/dynamicBooking';
import type {
  DynamicQuoteRequest,
  DynamicQuoteState,
} from '../../types/dynamicPricing';
import { createDynamicBookingDraft } from '../../utils/dynamicBookingDraft';
import { validateDynamicBookingDraft } from '../../utils/dynamicBookingValidation';
import { isQuoteExpired } from '../../utils/dynamicQuoteValidation';
import { createQuoteRequestFingerprint } from '../../utils/dynamicQuoteSnapshot';

type BookingType = 'NOW' | 'SCHEDULE';

const MAX_HOURS = 12;

export default function CustomerBookingScreen() {
  const params = useLocalSearchParams<{
    rebookOrigin?: string;
    categoryId?: string;
    categoryName?: string;
    taskId?: string;
    addressText?: string;
    latitude?: string;
    longitude?: string;
    offerId?: string;
    selectedHelperId?: string;
    selectedHelperName?: string;
    assignmentMode?: 'DIRECT' | 'AUTOMATIC';
    bookingType?: BookingType;
    scheduledDate?: string;
    scheduledTime?: string;
  }>();

  const initialParsedHelperId = Number(params.selectedHelperId);
  const initialHelperId =
    Number.isSafeInteger(initialParsedHelperId) && initialParsedHelperId > 0
      ? initialParsedHelperId
      : undefined;
  const initialHelperName = params.selectedHelperName?.trim() || undefined;
  const [selectionMode, setSelectionMode] = useState<HelperSelectionMode>(
    params.assignmentMode === 'DIRECT' && initialHelperId && initialHelperName
      ? 'DIRECT'
      : 'AUTO'
  );
  const [selectedHelperId, setSelectedHelperId] = useState<number | undefined>(
    initialHelperId
  );
  const [selectedHelperName, setSelectedHelperName] = useState<
    string | undefined
  >(initialHelperName);
  const [selectedHelperContextKey, setSelectedHelperContextKey] = useState<
    string | null
  >(null);
  const [helperClearedNotice, setHelperClearedNotice] = useState('');
  const assignmentMode: 'DIRECT' | 'AUTOMATIC' =
    selectionMode === 'DIRECT' ? 'DIRECT' : 'AUTOMATIC';
  const isRebookDirect =
    assignmentMode === 'DIRECT' && params.rebookOrigin === 'REBOOK';
  const rebookRequestIdRef = useRef(0);
  const [isDirectContextChanged, setIsDirectContextChanged] = useState(false);
  const isInvalidDirectSelection =
    selectionMode === 'NEEDS_RESELECTION' ||
    (assignmentMode === 'DIRECT' &&
      (selectedHelperId === undefined ||
        !selectedHelperName ||
        isDirectContextChanged));
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const whereSectionY = React.useRef(0);

  const scrollToAddressSection = () => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(0, whereSectionY.current - 20),
      animated: true,
    });
  };

  const [categoryId, setCategoryId] = useState<number | null>(
    params.categoryId ? Number(params.categoryId) : null
  );
  const [categoryName, setCategoryName] = useState<string>(params.categoryName || 'Service');
  const [formConfig, setFormConfig] = useState<CategoryFormConfig | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [dynamicConfig, setDynamicConfig] = useState<ServiceBookingConfig | null>(null);
  const [dynamicDraft, setDynamicDraft] = useState<DynamicBookingDraft | null>(null);
  const [dynamicErrors, setDynamicErrors] = useState<DynamicBookingErrors>({});
  const dynamicConfigRequestIdRef = useRef(0);
  const [quoteState, setQuoteState] = useState<DynamicQuoteState>({ status: 'IDLE' });
  const [quoteRefreshNonce, setQuoteRefreshNonce] = useState(0);
  const quoteRequestIdRef = useRef(0);
  const quoteFingerprintRef = useRef<string | null>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(
    params.offerId || null
  );
  const [bookingOffersState, setBookingOffersState] =
    useState<BookingOffersState>({ status: 'IDLE' });
  const [offerEligibilityRefreshNonce, setOfferEligibilityRefreshNonce] =
    useState(0);
  const offerEligibilityRequestIdRef = useRef(0);
  const [bookingBannerState, setBookingBannerState] =
    useState<PromotionalBannerState>({ status: 'IDLE' });
  const bookingBannerRequestIdRef = useRef(0);
  const isConfirmingRef = useRef(false);
  const confirmationAttemptRef = useRef<{
    quoteId: string;
    idempotencyKey: string;
  } | null>(null);
  const hasAppliedInitialTask = useRef(false);
  const estimateRequestId = useRef(0);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [addressModalVisible, setAddressModalVisible] = useState(false);

  const [bookingType, setBookingType] = useState<BookingType>(
    params.bookingType === 'SCHEDULE' ? 'SCHEDULE' : 'NOW'
  );
  const [serviceAddress, setServiceAddress] = useState(params.addressText || '');
  const [latitude, setLatitude] = useState(params.latitude || '');
  const [longitude, setLongitude] = useState(params.longitude || '');
  const [bookingInstructions, setBookingInstructions] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [scheduledDate, setScheduledDate] = useState(params.scheduledDate || '');
  const [scheduledTime, setScheduledTime] = useState(params.scheduledTime || '');

  const [estimate, setEstimate] = useState<BookingEstimateResponse | null>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const parsedLat = Number(latitude);
  const parsedLng = Number(longitude);
  const hasValidServiceAddress =
    Boolean(serviceAddress.trim()) &&
    latitude.trim() !== '' &&
    longitude.trim() !== '' &&
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;
  const [loadError, setLoadError] = useState('');

  const minHours = formConfig ? Math.max(1, Number(formConfig.minimumHours) || 1) : 1;

  const bookingSetupRequestIdRef = useRef(0);
  const isBookingMountedRef = useRef(true);

  useEffect(() => {
    isBookingMountedRef.current = true;
    return () => {
      isBookingMountedRef.current = false;
      bookingSetupRequestIdRef.current += 1;
    };
  }, []);

  const loadBookingSetup = useCallback(async () => {
    const setupRequestId = ++bookingSetupRequestIdRef.current;
    if (isInvalidDirectSelection) {
      setLoadError('Invalid direct booking helper selection.');
      setIsLoadingConfig(false);
      return;
    }
    setIsLoadingConfig(true);
    setLoadError('');

    try {
      let resolvedCategoryId = categoryId;
      if (!resolvedCategoryId) {
        const categories = await customerCatalogService.listCategories();
        if (!isBookingMountedRef.current || setupRequestId !== bookingSetupRequestIdRef.current) {
          return;
        }
        const firstActive = categories.find((c) => c.active);
        if (!firstActive) {
          setLoadError('No active service categories found.');
          return;
        }
        resolvedCategoryId = firstActive.id;
        setCategoryId(firstActive.id);
        setCategoryName(firstActive.name);
      }

      // The helper filter on tasks is for instant booking; the quote checks a scheduled helper.
      const taskHelperId = params.bookingType === 'SCHEDULE' ? undefined : selectedHelperId;
      const [config, categoryTasks, addresses] = await Promise.all([
        customerCatalogService.getCategoryFormConfig(resolvedCategoryId),
        customerCatalogService.listCategoryTasks(
          resolvedCategoryId,
          taskHelperId
        ),
        customerProfileService.listAddresses().catch(() => [] as CustomerAddress[]),
      ]);
      if (!isBookingMountedRef.current || setupRequestId !== bookingSetupRequestIdRef.current) {
        return;
      }

      setFormConfig(config);
      setCategoryName(config.categoryName);
      const activeTasks = getActiveCategoryTasks(
        categoryTasks,
        resolvedCategoryId
      );
      if (taskHelperId && activeTasks.length === 0) {
        setSelectedTaskIds([]);
        setLoadError(
          'This helper has no eligible instant-booking tasks for this category.'
        );
        return;
      }
      const shouldApplyInitialTask = !hasAppliedInitialTask.current;

      hasAppliedInitialTask.current = true;

      setSelectedTaskIds((previous) =>
        resolveTaskSelection(
          previous,
          activeTasks,
          params.taskId,
          shouldApplyInitialTask
        )
      );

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
      if (isBookingMountedRef.current && setupRequestId === bookingSetupRequestIdRef.current) {
        setLoadError(parseApiError(error).userMessage);
      }
    } finally {
      if (isBookingMountedRef.current && setupRequestId === bookingSetupRequestIdRef.current) {
        setIsLoadingConfig(false);
      }
    }
  }, [
    categoryId,
    isInvalidDirectSelection,
    params.addressText,
    params.bookingType,
    params.taskId,
    selectedHelperId,
  ]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadBookingSetup();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadBookingSetup]);

  const fetchEstimate = useCallback(async () => {
    const requestId = ++estimateRequestId.current;
    setEstimate(null);
    if (dynamicConfig && dynamicDraft) {
      setIsEstimating(false);
      return;
    }

    if (!categoryId || isLoadingConfig || loadError || selectedTaskIds.length === 0) {
      setIsEstimating(false);
      return;
    }

    const coordinates = parseBookingCoordinates(
      latitude,
      longitude
    );

    if (!coordinates) {
      setIsEstimating(false);
      return;
    }

    const { latitude: lat, longitude: lng } = coordinates;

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
      if (requestId === estimateRequestId.current) {
        setEstimate(null);
      }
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
    dynamicConfig,
    dynamicDraft,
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

  const handleSafeBack = useCallback(() => {
    releaseNavigationFocus();
    const canGoBackSafely =
      Platform.OS === 'web'
        ? typeof window !== 'undefined' &&
          window.history.length > 1 &&
          router.canGoBack()
        : router.canGoBack();

    if (canGoBackSafely) {
      router.back();
      return;
    }

    if (categoryId) {
      router.replace({
        pathname: '/customer/service-details',
        params: {
          categoryId: String(categoryId),
          categoryName,
        },
      });
      return;
    }

    router.replace('/customer/(tabs)');
  }, [categoryId, categoryName]);

  const changeHours = (amount: number) => {
    setEstimatedHours((current) =>
      Math.min(MAX_HOURS, Math.max(minHours, current + amount))
    );
  };

  const scheduling = dynamicConfig?.scheduling;
  const scheduleWindow = useMemo(() => getScheduleWindow(scheduling), [scheduling]);
  const isDirectScheduled = assignmentMode === 'DIRECT' && bookingType === 'SCHEDULE';
  // A picked helper can be scheduled only when the service says so.
  const canSchedule = assignmentMode !== 'DIRECT' || dynamicConfig?.supportsScheduled === true;

  const getScheduledIso = useCallback((): string | null => {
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
      getScheduleTimeError(requested.getTime(), Date.now(), scheduleWindow)
    ) {
      return null;
    }

    return requested.toISOString();
  }, [scheduledDate, scheduledTime, scheduleWindow]);

  // Shown as soon as both fields are filled; the backend still has the final say.
  const [clockMs, setClockMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setClockMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const chosenMs =
    scheduledDate && scheduledTime
      ? new Date(`${scheduledDate}T${scheduledTime}:00`).getTime()
      : null;
  const scheduleError =
    chosenMs === null
      ? ''
      : Number.isNaN(chosenMs)
        ? 'Enter a valid date (YYYY-MM-DD) and time (HH:MM).'
        : (getScheduleTimeError(chosenMs, clockMs, scheduleWindow) ?? '');

  const selectSavedAddress = (addr: CustomerAddress) => {
    setServiceAddress(`${addr.addressLine1}, ${addr.city} ${addr.postalCode}`);
    setLatitude(String(addr.latitude));
    setLongitude(String(addr.longitude));
    if (addr.bookingInstructions) {
      setBookingInstructions(addr.bookingInstructions);
    }
  };

  const handleAddressSaved = (address: CustomerAddress) => {
    if (assignmentMode === 'DIRECT') {
      setIsDirectContextChanged(true);
    }
    setSavedAddresses((current) => {
      const exists = current.some((item) => item.id === address.id);
      return exists
        ? current.map((item) => (item.id === address.id ? address : item))
        : [...current, address];
    });

    selectSavedAddress(address);
    setAddressModalVisible(false);
  };

  const handleAddressDeleted = (addressId: number) => {
    if (assignmentMode === 'DIRECT') {
      setIsDirectContextChanged(true);
    }
    setSavedAddresses((current) =>
      current.filter((item) => item.id !== addressId)
    );

    // Do not leave a deleted address selected for this booking.
    const selectedWasDeleted =
      savedAddresses.some((item) => item.id === addressId) &&
      serviceAddress ===
        (() => {
          const deleted = savedAddresses.find((item) => item.id === addressId);
          return deleted
            ? `${deleted.addressLine1}, ${deleted.city} ${deleted.postalCode}`
            : '';
        })();

    if (selectedWasDeleted) {
      setServiceAddress('');
      setLatitude('');
      setLongitude('');
    }
  };

  const revalidateRebookForAddress = useCallback(
    async (address: CustomerAddress) => {
      if (!isRebookDirect || !selectedHelperId) return;

      const requestId = ++rebookRequestIdRef.current;
      setQuoteState({ status: 'IDLE' });

      try {
        const result = await customerBookingService.getHelperRebookEligibility(
          selectedHelperId,
          address.latitude,
          address.longitude
        );
        if (requestId !== rebookRequestIdRef.current) return;

        if (!result.eligible) {
          setIsDirectContextChanged(true);
          return;
        }

        const activeTaskId = selectedTaskIds[0];
        const stillOffered = result.offeredCategories.some(
          (cat) =>
            cat.categoryId === categoryId &&
            cat.tasks.some((t) => t.taskId === activeTaskId)
        );

        if (!stillOffered) {
          setIsDirectContextChanged(true);
          return;
        }

        setIsDirectContextChanged(false);
      } catch {
        if (requestId !== rebookRequestIdRef.current) return;
        setIsDirectContextChanged(true);
      }
    },
    [categoryId, isRebookDirect, selectedHelperId, selectedTaskIds]
  );

  const handleAddressSelected = (address: CustomerAddress) => {
    if (assignmentMode === 'DIRECT') {
      setIsDirectContextChanged(true);
    }
    selectSavedAddress(address);
    if (isRebookDirect) {
      void revalidateRebookForAddress(address);
    }
  };

  useEffect(() => {
    const requestId = ++dynamicConfigRequestIdRef.current;
    if (!categoryId || selectedTaskIds.length !== 1) {
      void Promise.resolve().then(() => {
        if (requestId !== dynamicConfigRequestIdRef.current) return;
        setDynamicConfig(null);
        setDynamicDraft(null);
        setDynamicErrors({});
      });
      return;
    }

    const taskId = selectedTaskIds[0];
    void customerCatalogService
      .getTaskFormConfig(categoryId, taskId, assignmentMode)
      .then((cfg) => {
        if (requestId !== dynamicConfigRequestIdRef.current) return;
        setDynamicConfig(cfg);
        setDynamicDraft(createDynamicBookingDraft(cfg));
        setDynamicErrors({});
      })
      .catch(() => {
        if (requestId !== dynamicConfigRequestIdRef.current) return;
        setDynamicConfig(null);
        setDynamicDraft(null);
        setDynamicErrors({});
      });
  }, [assignmentMode, categoryId, selectedTaskIds]);

  const buildCurrentQuoteRequest = useCallback((): DynamicQuoteRequest | null => {
    if (
      !dynamicConfig ||
      !dynamicDraft ||
      isInvalidDirectSelection ||
      !serviceAddress.trim() ||
      dynamicDraft.categoryId !== categoryId ||
      selectedTaskIds.length !== 1 ||
      dynamicDraft.taskId !== selectedTaskIds[0]
    ) return null;

    const coords = parseBookingCoordinates(latitude, longitude);
    if (!coords) return null;

    const scheduledAt = bookingType === 'SCHEDULE' ? getScheduledIso() : undefined;

    if (bookingType === 'SCHEDULE' && (!scheduledAt || !canSchedule)) return null;

    return {
      bookingDraft: dynamicDraft,
      bookingMode: bookingType === 'NOW' ? 'INSTANT' : 'SCHEDULED',
      ...(scheduledAt ? { scheduledAt } : {}),
      addressText: serviceAddress.trim(),
      latitude: coords.latitude,
      longitude: coords.longitude,
      ...(selectedOfferId ? { offerId: selectedOfferId } : {}),
      ...(assignmentMode === 'DIRECT' && selectedHelperId !== undefined
        ? { assignmentMode: 'DIRECT', selectedHelperId }
        : {}),
    };

  }, [
    dynamicConfig, dynamicDraft, isInvalidDirectSelection,
    serviceAddress, categoryId, selectedTaskIds,
    latitude, longitude, assignmentMode, bookingType,
    getScheduledIso, selectedOfferId, selectedHelperId, canSchedule,
  ]);

  useEffect(() => {
    const requestId = ++quoteRequestIdRef.current;
    quoteFingerprintRef.current = null;
    if (isInvalidDirectSelection) {
      void Promise.resolve().then(() => {
        if (requestId !== quoteRequestIdRef.current) return;
        setQuoteState({
          status: 'ERROR',
          message: 'Invalid direct booking helper selection.',
        });
      });
      return;
    }

    if (!dynamicConfig || !dynamicDraft || !serviceAddress.trim()) {
      void Promise.resolve().then(() => {
        if (requestId !== quoteRequestIdRef.current) return;
        setQuoteState({ status: 'IDLE' });
      });
      return;
    }

    const validationErrors = validateDynamicBookingDraft(dynamicConfig, dynamicDraft);
    const coords = parseBookingCoordinates(latitude, longitude);
    if (Object.keys(validationErrors).length > 0 || !coords) {
      void Promise.resolve().then(() => {
        if (requestId !== quoteRequestIdRef.current) return;
        setQuoteState({ status: 'IDLE' });
      });
      return;
    }

    const quoteRequest = buildCurrentQuoteRequest();
    if (!quoteRequest) {
      void Promise.resolve().then(() => {
        if (requestId !== quoteRequestIdRef.current) return;
        setQuoteState({ status: 'IDLE' });
      });
      return;
    }

    void Promise.resolve().then(() => {
      if (requestId !== quoteRequestIdRef.current) return;
      setQuoteState({ status: 'LOADING' });
      void customerBookingService
        .createBookingQuote(quoteRequest)
        .then((quote) => {
          if (requestId !== quoteRequestIdRef.current) return;
          if (
            assignmentMode === 'DIRECT' &&
            (quote.assignmentMode !== 'DIRECT' ||
              quote.selectedHelperId !== selectedHelperId)
          ) {
            setQuoteState({
              status: 'ERROR',
              message: 'Returned quote does not match the selected helper.',
            });
            return;
          }
          if (isQuoteExpired(quote)) {
            setQuoteState({ status: 'EXPIRED', quote });
          } else {
            quoteFingerprintRef.current = createQuoteRequestFingerprint(
              quoteRequest,
              dynamicConfig.pricingModel
            );
            setQuoteState({ status: 'READY', quote });
          }
        })
        .catch((error) => {
          if (requestId !== quoteRequestIdRef.current) return;
          const parsed = parseApiError(error);
          const message =
            quoteRequest.assignmentMode === 'DIRECT' && quoteRequest.bookingMode === 'SCHEDULED'
              ? getDirectScheduledErrorMessage(parsed)
              : getScheduledErrorMessage(parsed);
          if (parsed.status === 503 || parsed.status === 404) {
            setQuoteState({ status: 'UNAVAILABLE', message });
          } else {
            setQuoteState({ status: 'ERROR', message });
          }
        });
    });
  }, [
    dynamicConfig,
    dynamicDraft,
    bookingType,
    serviceAddress,
    latitude,
    longitude,
    scheduledDate,
    buildCurrentQuoteRequest,
    quoteRefreshNonce,
    selectedOfferId,
    assignmentMode,
    selectedHelperId,
    isInvalidDirectSelection,
  ]);

  const activeQuoteId =
    quoteState.status === 'READY' && !isQuoteExpired(quoteState.quote)
      ? quoteState.quote.quoteId
      : null;

  useEffect(() => {
    const requestId = ++offerEligibilityRequestIdRef.current;
    void Promise.resolve().then(() => {
      if (requestId !== offerEligibilityRequestIdRef.current) return;
      const taskId = selectedTaskIds.length === 1 ? selectedTaskIds[0] : null;

      if (!categoryId || !taskId) {
        setBookingOffersState({ status: 'IDLE' });
        return;
      }

      if (quoteState.status === 'ERROR' || quoteState.status === 'UNAVAILABLE') {
        setBookingOffersState({
          status: 'ERROR',
          message: quoteState.message,
        });
        return;
      }

      if (quoteState.status === 'EXPIRED') {
        setBookingOffersState({
          status: 'ERROR',
          message: 'Refresh the estimate to check offer eligibility again.',
        });
        return;
      }

      if (quoteState.status !== 'READY' || !activeQuoteId) {
        setBookingOffersState({ status: 'LOADING' });
        return;
      }

      const quote = quoteState.quote;
      const quoteOfferId = quote.appliedOffer?.id ?? null;
      if (
        quote.categoryId !== categoryId ||
        quote.taskId !== taskId ||
        quote.bookingMode !== (bookingType === 'NOW' ? 'INSTANT' : 'SCHEDULED') ||
        quoteOfferId !== selectedOfferId
      ) {
        setBookingOffersState({ status: 'LOADING' });
        return;
      }

      const scheduledAt = bookingType === 'SCHEDULE' ? getScheduledIso() : undefined;
      if (bookingType === 'SCHEDULE' && !scheduledAt) {
        setBookingOffersState({ status: 'IDLE' });
        return;
      }

      setBookingOffersState({ status: 'LOADING' });
      void customerBookingService
        .evaluateOfferEligibility({
          categoryId,
          taskId,
          bookingMode: bookingType === 'NOW' ? 'INSTANT' : 'SCHEDULED',
          ...(scheduledAt ? { scheduledAt } : {}),
          quoteId: activeQuoteId,
        })
        .then((items) => {
          if (requestId !== offerEligibilityRequestIdRef.current) return;
          setBookingOffersState({ status: 'READY', items });
        })
        .catch((error) => {
          if (requestId !== offerEligibilityRequestIdRef.current) return;
          setBookingOffersState({
            status: 'ERROR',
            message: parseApiError(error).userMessage,
          });
        });
    });

    return () => {
      offerEligibilityRequestIdRef.current += 1;
    };
  }, [
    activeQuoteId,
    bookingType,
    categoryId,
    getScheduledIso,
    offerEligibilityRefreshNonce,
    quoteState,
    selectedOfferId,
    selectedTaskIds,
  ]);

  const loadBookingBanners = useCallback(async () => {
    const requestId = ++bookingBannerRequestIdRef.current;
    setBookingBannerState({ status: 'LOADING' });
    try {
      const items = await customerCatalogService.listPromotionalBanners('BOOKING');
      if (requestId !== bookingBannerRequestIdRef.current) return;
      setBookingBannerState({ status: 'READY', items });
    } catch {
      if (requestId !== bookingBannerRequestIdRef.current) return;
      setBookingBannerState({
        status: 'ERROR',
        message: 'Unable to load booking promotions.',
      });
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadBookingBanners);
    return () => {
      bookingBannerRequestIdRef.current += 1;
    };
  }, [loadBookingBanners]);

  const handleBookingBannerAction = useCallback((action: PromotionAction) => {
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
    if (action.type === 'OFFER') {
      setSelectedOfferId(action.offerId);
    }
  }, []);

  const {
    currentContextKey: helperDiscoveryContextKey,
    eligibleHelpers,
    eligibleHelpersContextKey,
    hasMoreHelpers,
    isLoadingHelpers,
    isLoadingMoreHelpers,
    helpersError,
    loadMoreHelpersError,
    loadMoreHelpers,
    retryHelpers,
  } = useBookingHelperDiscovery({
    categoryId: categoryId ?? 0,
    taskId: selectedTaskIds.length === 1 ? selectedTaskIds[0] : null,
    latitude: parsedLat,
    longitude: parsedLng,
    bookingType,
    scheduledAt: bookingType === 'SCHEDULE' ? getScheduledIso() : null,
    estimatedHours,
    enabled: hasValidServiceAddress && !isLoadingConfig,
  });

  useEffect(() => {
    if (
      isRebookDirect ||
      selectionMode !== 'DIRECT' ||
      isLoadingHelpers ||
      !helperDiscoveryContextKey ||
      eligibleHelpersContextKey !== helperDiscoveryContextKey
    ) {
      return;
    }
    const match = eligibleHelpers.find((h) => h.helperId === selectedHelperId);
    if (!match || !isHelperSelectable(match, bookingType === 'SCHEDULE')) {
      let cancelled = false;
      void Promise.resolve().then(() => {
        if (cancelled) return;
        setSelectionMode('NEEDS_RESELECTION');
        setSelectedHelperId(undefined);
        setSelectedHelperName(undefined);
        setSelectedHelperContextKey(null);
        setHelperClearedNotice(
          'Your previously selected helper is unavailable for this service, location, or schedule. Please choose another helper or select "Find a helper for me".'
        );
      });
      return () => {
        cancelled = true;
      };
    } else if (selectedHelperContextKey !== helperDiscoveryContextKey) {
      let cancelled = false;
      void Promise.resolve().then(() => {
        if (!cancelled) {
          setSelectedHelperContextKey(helperDiscoveryContextKey);
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, [
    isRebookDirect,
    selectionMode,
    isLoadingHelpers,
    helperDiscoveryContextKey,
    eligibleHelpersContextKey,
    eligibleHelpers,
    selectedHelperId,
    selectedHelperContextKey,
    bookingType,
  ]);

  const handleConfirmBooking = async () => {
    if (selectedTaskIds.length === 0) {
      platformAlert.warning(
        'Select a Service',
        'Please select a service option before confirming.'
      );
      return;
    }
    if (selectionMode === 'NEEDS_RESELECTION') {
      platformAlert.error(
        'Helper Selection Required',
        'Please choose an available helper or select "Find a helper for me" to continue.'
      );
      return;
    }

    if (
      assignmentMode === 'DIRECT' &&
      !isRebookDirect &&
      (isLoadingHelpers ||
        !helperDiscoveryContextKey ||
        selectedHelperContextKey !== helperDiscoveryContextKey ||
        eligibleHelpersContextKey !== helperDiscoveryContextKey)
    ) {
      platformAlert.warning(
        'Verifying Helper Availability',
        'Please wait until helper eligibility is confirmed for your current selection.'
      );
      return;
    }

    if (assignmentMode === 'DIRECT' && (isInvalidDirectSelection || !dynamicConfig || !dynamicDraft)) {
      platformAlert.warning(
        'Direct Booking Unavailable',
        'Direct booking requires a valid helper selection, service configuration, and quote.'
      );
      return;
    }

    if (dynamicConfig && dynamicDraft) {
      if (isConfirmingRef.current) {
        return;
      }

      const validationErrors = validateDynamicBookingDraft(dynamicConfig, dynamicDraft);
      setDynamicErrors(validationErrors);
      if (Object.keys(validationErrors).length > 0) {
        return;
      }

      const currentRequest = buildCurrentQuoteRequest();

      if (
        !currentRequest ||
        quoteFingerprintRef.current !== createQuoteRequestFingerprint(
          currentRequest,
          dynamicConfig.pricingModel
        ) ||
        quoteState.status !== 'READY' ||
        isQuoteExpired(quoteState.quote) ||
        (assignmentMode === 'DIRECT' &&
          (quoteState.quote.assignmentMode !== 'DIRECT' ||
            quoteState.quote.selectedHelperId !== selectedHelperId))
      ) {
        platformAlert.warning(
          'Quote Required',
          'Please wait for a valid quote before confirming your booking.'
        );
        return;
      }

      const activeQuote = quoteState.quote;
      const activeRequestId = quoteRequestIdRef.current;
      const idempotencyKey =
        confirmationAttemptRef.current?.quoteId === activeQuote.quoteId
          ? confirmationAttemptRef.current.idempotencyKey
          : `confirm-${activeQuote.quoteId}-${Date.now()}`;

      confirmationAttemptRef.current = {
        quoteId: activeQuote.quoteId,
        idempotencyKey,
      };

      isConfirmingRef.current = true;
      setIsSubmitting(true);
      try {
        const latestQuote = await customerBookingService.getBookingQuote(
          activeQuote.quoteId
        );
        if (
          activeRequestId !== quoteRequestIdRef.current ||
          latestQuote.quoteId !== activeQuote.quoteId ||
          isQuoteExpired(latestQuote) ||
          (assignmentMode === 'DIRECT' &&
            (latestQuote.assignmentMode !== 'DIRECT' ||
              latestQuote.selectedHelperId !== selectedHelperId))
        ) {
          confirmationAttemptRef.current = null;
          platformAlert.warning(
            'Quote Unavailable',
            'Your quote is no longer valid for this booking. Please refresh and try again.'
          );
          return;
        }

        const confirmed = await customerBookingService.confirmDynamicBooking({
          quoteId: activeQuote.quoteId,
          idempotencyKey,
        });
        confirmationAttemptRef.current = null;
        releaseNavigationFocus();
        if (bookingType === 'SCHEDULE') {
          // No instant search countdown: show the scheduled progress instead.
          router.replace({
            pathname: '/customer/booking-details',
            params: {
              bookingId: String(confirmed.bookingId),
              ...(assignmentMode === 'DIRECT'
                ? { assignmentMode: 'DIRECT', selectedHelperName }
                : {}),
            },
          });
          return;
        }
        router.push({
          pathname: '/customer/finding-helper',
          params: {
            bookingId: String(confirmed.bookingId),
            service: categoryName,
            bookingType,
            address: serviceAddress.trim(),
            ...(assignmentMode === 'DIRECT'
              ? {
                  assignmentMode: 'DIRECT',
                  ...(selectedHelperName ? { selectedHelperName } : {}),
                }
              : {}),
          },
        });
      } catch (error) {
        const parsed = parseApiError(error);
        if (parsed.code === 'QUOTE_STALE' || parsed.code === 'QUOTE_EXPIRED') {
          confirmationAttemptRef.current = null;
          setQuoteRefreshNonce((n) => n + 1);
          platformAlert.warning(
            'Quote Updated',
            'Pricing or availability changed. Please review the refreshed quote and confirm again.'
          );
          return;
        }
        // These depend on the chosen time, so the customer can fix them on this screen.
        if (
          isDirectScheduled &&
          (parsed.code === 'HELPER_UNAVAILABLE' ||
            parsed.code === 'HELPER_OUT_OF_COVERAGE' ||
            parsed.code === 'DIRECT_DURATION_UNAVAILABLE' ||
            parsed.code === 'SCHEDULED_TIME_TOO_SOON')
        ) {
          confirmationAttemptRef.current = null;
          setQuoteRefreshNonce((n) => n + 1);
          platformAlert.warning('Time Unavailable', getDirectScheduledErrorMessage(parsed));
          return;
        }
        if (
          parsed.code === 'DIRECT_HELPER_INELIGIBLE' ||
          parsed.code === 'DIRECT_TASK_NOT_ELIGIBLE' ||
          parsed.code === 'HELPER_OFFLINE' ||
          parsed.code === 'HELPER_LOCATION_STALE' ||
          parsed.code === 'HELPER_OUT_OF_COVERAGE' ||
          parsed.code === 'HELPER_UNAVAILABLE'
        ) {
          confirmationAttemptRef.current = null;
          setIsDirectContextChanged(true);
          platformAlert.warning('Helper Unavailable', parsed.userMessage);
          return;
        }
        platformAlert.error(
          'Confirmation Failed',
          getScheduledErrorMessage(parsed)
        );
      } finally {
        isConfirmingRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }
    if (
      isSubmitting ||
      !categoryId ||
      isLoadingConfig ||
      loadError
    ) return;

    const address = serviceAddress.trim();
    const coordinates = parseBookingCoordinates(latitude, longitude);

    // Require a selected address with valid coordinates. Open the shared
    // address manager so the customer can choose or add a service address.
    if (!address || !coordinates) {
      scrollToAddressSection();
      setAddressModalVisible(true);
      return;
    }

    const { latitude: lat, longitude: lng } = coordinates;
    let scheduledAtIso: string | undefined;

    if (bookingType === 'SCHEDULE') {
      const iso = getScheduledIso();

      if (!iso) {
        platformAlert.warning(
          'Invalid schedule',
          scheduleError || 'Choose a date and time for your booking.'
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
          addressText: address,
        });

      if (!locationValidation.serviceable) {
        scrollToAddressSection();

        platformAlert.warning(
          'Location Outside Service Area',
          locationValidation.message ||
            'MyDosth service is not available at this location.'
        );

        return;
      }

      const created = await customerBookingService.createBooking({
        categoryId,
        taskIds:
          selectedTaskIds.length > 0
            ? selectedTaskIds
            : undefined,
        addressText: address,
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

      if (scheduledAtIso) {
        router.replace({
          pathname: '/customer/booking-details',
          params: { bookingId: String(created.id) },
        });
        return;
      }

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
      platformAlert.error(
        'Booking Failed',
        getScheduledErrorMessage(parseApiError(error))
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingConfig) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color="#151629" />
          <Text
            style={localStyles.loadingText}
            accessibilityLiveRegion="polite"
          >
            Loading booking options...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <Text
            style={localStyles.errorText}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            {loadError}
          </Text>
          <AppButton title="Retry" onPress={() => void loadBookingSetup()} />
        </View>
      </SafeAreaView>
    );
  }

  const hourlyRate = estimate?.hourlyRate ?? formConfig?.hourlyRate ?? 0;
  const totalEstimate = estimate?.totalEstimate ?? null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable
          style={[styles.backButton, { backgroundColor: '#F1F2F6', borderRadius: 20 }]}
          onPress={handleSafeBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={22} color="#151629" />
        </Pressable>

        <Text style={styles.headerTitle}>{categoryName}</Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!isLoadingConfig && !loadError && selectedTaskIds.length === 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Service Selection Required</Text>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 12 }}>
              No valid service task is selected for this booking. Please select a service to continue.
            </Text>
            <AppButton
              title="Select Service"
              variant="outline"
              onPress={handleSafeBack}
              fullWidth
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When</Text>
          {assignmentMode === 'DIRECT' && selectedHelperName ? (
            <View
              style={{
                backgroundColor: '#FFF2C2',
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: '#FFC619',
                marginBottom: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Ionicons name="person-circle-outline" size={28} color="#151629" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#151629' }}>
                  Selected Helper (Direct Booking)
                </Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.text }}>
                  {selectedHelperName}
                </Text>
                {isDirectContextChanged ? (
                  <Text style={{ fontSize: 12, color: COLORS.error, marginTop: 2 }}>
                    Service location changed. Please go back and reselect a helper for this address.
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}

          {(() => {
            const isDirectModeLocked =
              selectionMode === 'DIRECT' ||
              selectionMode === 'NEEDS_RESELECTION';
            const showNow = !isDirectModeLocked || bookingType === 'NOW';
            const showSchedule =
              !isDirectModeLocked || bookingType === 'SCHEDULE';

            return (
              <View style={styles.bookingTypeRow}>
                {showNow ? (
                  <Pressable
                    style={[
                      styles.bookingTypeButton,
                      bookingType === 'NOW' && styles.bookingTypeSelected,
                    ]}
                    onPress={() => {
                      if (!isDirectModeLocked) setBookingType('NOW');
                    }}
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
                ) : null}

                {showSchedule ? (
                  <Pressable
                    style={[
                      styles.bookingTypeButton,
                      bookingType === 'SCHEDULE' && styles.bookingTypeSelected,
                    ]}
                    onPress={() => {
                      if (!isDirectModeLocked) setBookingType('SCHEDULE');
                    }}
                    disabled={!canSchedule}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: bookingType === 'SCHEDULE' }}
                  >
                    <Text
                      style={[
                        styles.bookingTypeText,
                        bookingType === 'SCHEDULE' &&
                          styles.bookingTypeTextSelected,
                      ]}
                    >
                      Schedule
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })()}
          {!canSchedule && dynamicConfig ? (
            <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 6 }}>
              This service can only be booked for now with a specific helper.
            </Text>
          ) : null}

          {bookingType === 'SCHEDULE' && (
            <View style={styles.scheduleFields}>
              <ScheduleDateTimeSelector
                scheduledDate={scheduledDate}
                scheduledTime={scheduledTime}
                onSelectDate={setScheduledDate}
                onSelectTime={setScheduledTime}
                nowMs={clockMs}
                scheduleWindow={scheduleWindow}
              />
            </View>
          )}

          {bookingType === 'SCHEDULE' && (
            <Text
              style={{ fontSize: 12, marginTop: 8, color: scheduleError ? COLORS.error : COLORS.textSecondary }}
              accessibilityLiveRegion="polite"
            >
              {scheduleError ||
                `Choose ${formatDuration(scheduleWindow.minLeadMs)} to ${formatDuration(scheduleWindow.maxAheadMs)} ahead. ${
                  assignmentMode === 'DIRECT'
                    ? `${selectedHelperName ?? 'Your helper'} must accept. No one else is assigned instead.`
                    : 'A helper is assigned in advance.'
                }`}
            </Text>
          )}
        </View>

        <View
          style={styles.section}
          onLayout={(event) => {
            whereSectionY.current = event.nativeEvent.layout.y;
          }}
        >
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
                  accessibilityRole="button"
                >
                  <Text style={localStyles.savedAddressLabel}>{addr.label}</Text>
                  <Text style={localStyles.savedAddressText} numberOfLines={1}>
                    {addr.addressLine1}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <Pressable
            style={[
              localStyles.addressPicker,
              !hasValidServiceAddress && localStyles.addressPickerMissing,
            ]}
            onPress={() => setAddressModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Choose or add service address"
          >
            <View style={{ flex: 1 }}>
              <Text style={localStyles.addressPickerLabel}>
                {serviceAddress ? 'Selected service address' : 'Select service address'}
              </Text>
              <Text style={localStyles.addressPickerText}>
                {serviceAddress || 'Choose a saved address or add a new one'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#151629" />
          </Pressable>

          {!hasValidServiceAddress ? (
            <View style={localStyles.addressHintRow}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#5F667A"
              />
              <Text style={localStyles.addressHintText}>
                Please select a service address to calculate your estimated total and find available helpers.
              </Text>
            </View>
          ) : null}



          {bookingBannerState.status === 'READY' &&
          bookingBannerState.items.length === 0 ? null : (
            <PromotionalCarousel
              state={bookingBannerState}
              placement="BOOKING"
              onAction={handleBookingBannerAction}
              onRetry={() => void loadBookingBanners()}
            />
          )}

          {dynamicConfig && dynamicDraft ? (
            <>
              <DynamicBookingForm
                config={dynamicConfig}
                draft={dynamicDraft}
                errors={dynamicErrors}
                onChange={(next) => {
                  setDynamicDraft(next);
                  setDynamicErrors({});
                }}
              />
              <DynamicQuoteStatus
                state={quoteState}
                onRefresh={() => setQuoteRefreshNonce((n) => n + 1)}
              />
              {quoteState.status !== 'IDLE' && selectedTaskIds.length === 1 ? (
                <BookingOfferSelector
                  state={bookingOffersState}
                  selectedOfferId={selectedOfferId}
                  onChange={setSelectedOfferId}
                  disabled={quoteState.status === 'LOADING'}
                  onRetry={() => {
                    if (quoteState.status === 'READY') {
                      setOfferEligibilityRefreshNonce((n) => n + 1);
                    } else {
                      setQuoteRefreshNonce((n) => n + 1);
                    }
                  }}
                />
              ) : null}
            </>
          ) : null}

          <TextInput
            style={[
              localStyles.instructionsInput,
              { backgroundColor: '#F1F2F6', borderColor: '#E2E4EC', borderRadius: 12 },
            ]}
            value={bookingInstructions}
            onChangeText={setBookingInstructions}
            placeholder="Optional instructions for helper"
            accessibilityLabel="Optional booking instructions"
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        {!(dynamicConfig && dynamicDraft) && (
          <>
        <View style={styles.hoursSection}>
          <View style={styles.hoursDescription}>
            <Text style={styles.sectionTitle}>Estimated hours</Text>
            <Text style={styles.hoursSubtitle}>You pay for time worked.</Text>
          </View>

          <View style={styles.hoursControl}>
            <Pressable
              style={[
                styles.hoursButton,
                estimatedHours <= minHours && { opacity: 0.45 },
              ]}
              onPress={() => changeHours(-1)}
              disabled={estimatedHours <= minHours}
              accessibilityRole="button"
              accessibilityLabel="Decrease estimated hours"
              accessibilityState={{
                disabled: estimatedHours <= minHours,
              }}
            >
              <Ionicons name="remove" size={20} color={COLORS.text} />
            </Pressable>

            <Text
              style={styles.hoursValue}
              accessibilityLabel={`Estimated hours: ${estimatedHours}`}
              accessibilityLiveRegion="polite"
            >
              {estimatedHours}
            </Text>

            <Pressable
              style={[
                styles.hoursButton,
                estimatedHours >= MAX_HOURS && { opacity: 0.45 },
              ]}
              onPress={() => changeHours(1)}
              disabled={estimatedHours >= MAX_HOURS}
              accessibilityRole="button"
              accessibilityLabel="Increase estimated hours"
              accessibilityState={{
                disabled: estimatedHours >= MAX_HOURS,
              }}
            >
              <Ionicons name="add" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        <BookingHelperSection
          selectionMode={selectionMode}
          selectedHelperId={selectedHelperId}
          isScheduled={bookingType === 'SCHEDULE'}
          hasValidServiceAddress={hasValidServiceAddress}
          hasSingleTask={selectedTaskIds.length === 1}
          hasValidSchedule={Boolean(getScheduledIso())}
          helpers={eligibleHelpers}
          isLoading={isLoadingHelpers}
          isLoadingMore={isLoadingMoreHelpers}
          hasMore={hasMoreHelpers}
          error={helpersError}
          loadMoreError={loadMoreHelpersError}
          helperClearedNotice={helperClearedNotice}
          contextKey={helperDiscoveryContextKey}
          onSelectAuto={() => {
            setSelectionMode('AUTO');
            setSelectedHelperId(undefined);
            setSelectedHelperName(undefined);
            setSelectedHelperContextKey(null);
            setHelperClearedNotice('');
          }}
          onSelectHelper={(helper) => {
            setSelectionMode('DIRECT');
            setSelectedHelperId(helper.helperId);
            setSelectedHelperName(helper.displayName);
            setSelectedHelperContextKey(helperDiscoveryContextKey);
            setHelperClearedNotice('');
            setIsDirectContextChanged(false);
          }}
          onRetry={retryHelpers}
          onLoadMore={loadMoreHelpers}
        />

        <View style={styles.estimateCard}>
          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>Rate</Text>
            <Text style={styles.estimateValue}>
              ₹{hourlyRate} / hour
            </Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>Minimum hours</Text>
            <Text style={styles.estimateValue}>{minHours} hr</Text>
          </View>

          {estimate && (
            <>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Base price</Text>
                <Text style={styles.estimateValue}>
                  ₹{estimate.basePrice}
                </Text>
              </View>

              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>
                  Platform & tax est.
                </Text>
                <Text style={styles.estimateValue}>
                  ₹{(Number(estimate.feeAmount) + Number(estimate.taxAmount)).toFixed(2)}
                </Text>
              </View>
            </>
          )}
        </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.estimateRow}>
          <Text style={styles.totalLabel}>
            Estimated total
          </Text>

          <Text
            style={styles.totalAmount}
            accessibilityLiveRegion="polite"
          >
            {dynamicConfig && dynamicDraft
              ? quoteState.status === 'LOADING'
                ? 'Calculating...'
                : quoteState.status === 'READY'
                  ? `₹${(quoteState.quote.breakdown.totalMinor / 100).toFixed(2)}`
                  : !hasValidServiceAddress
                    ? 'Address required'
                    : 'Unavailable'
              : isEstimating
                ? 'Calculating...'
                : totalEstimate !== null
                  ? `₹${totalEstimate}`
                  : !hasValidServiceAddress
                    ? 'Address required'
                    : 'Unavailable'}
          </Text>
        </View>

        <AppButton
          title={assignmentMode === 'DIRECT' ? 'Confirm Booking' : 'Confirm and find helper'}
          onPress={() => void handleConfirmBooking()}
          variant="primary"
          size="medium"
          fullWidth
          loading={isSubmitting}
          disabled={
            isSubmitting ||
            selectedTaskIds.length === 0 ||
            !hasValidServiceAddress ||
            (!(dynamicConfig && dynamicDraft) && isEstimating) ||
            quoteState.status === 'LOADING' ||
            (Boolean(dynamicConfig && dynamicDraft) &&
              quoteState.status !== 'READY') ||
            (bookingType === 'SCHEDULE' &&
              (!scheduledDate.trim() || !scheduledTime.trim()))
          }
          textColor="#151629"
          style={{
            ...styles.confirmButton,
            backgroundColor: '#FFC619',
            borderRadius: 12,
          }}
        />
      </View>

      <CustomerAddressModal
        visible={addressModalVisible}
        addresses={savedAddresses}
        selectedAddressId={
          savedAddresses.find((item) =>
            serviceAddress === `${item.addressLine1}, ${item.city} ${item.postalCode}`
          )?.id ?? null
        }
        onClose={() => setAddressModalVisible(false)}
        onAddressSaved={handleAddressSaved}
        onAddressDeleted={handleAddressDeleted}
        onAddressSelected={handleAddressSelected}
      />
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
  savedAddressScroll: {
    marginBottom: SPACING.sm,
  },
  savedAddressChip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FFF2C2',
    borderWidth: 1,
    borderColor: '#FFC619',
    marginRight: SPACING.sm,
    maxWidth: 180,
  },
  savedAddressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#151629',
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
  addressPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: '#FFFFFF',
    gap: SPACING.sm,
  },
  addressPickerMissing: {
    borderColor: '#FFC619',
    backgroundColor: '#FFF8DF',
  },
  addressHintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 8,
  },
  addressHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#5F667A',
  },
  addressPickerLabel: {
    color: '#151629',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  addressPickerText: {
    color: COLORS.text,
    fontSize: 14,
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
