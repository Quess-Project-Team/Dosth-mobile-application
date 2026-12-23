import React, { useCallback, useEffect, useState, useRef } from 'react';
import { styles } from '../../../styles/customer/customerHome.styles';
import { styles as tabStyles } from '../../../styles/customer/customerTabs.styles';
import { BlurView, BlurTargetView } from 'expo-blur';
import SubcategorySheet from '../../../components/customer/home/SubcategorySheet';
import {
  ActivityIndicator,
  BackHandler,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Animated,
  Easing,
  Image,
  RefreshControl,
  type ViewStyle,
} from 'react-native';
import { router, useNavigation, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import CustomerHeader from '../../../components/customer/home/CustomerHeader';
import ServiceSearchBar from '../../../components/customer/home/ServiceSearchBar';
import QuickBookingCard from '../../../components/customer/home/QuickBookingCard';
import ServiceCard from '../../../components/customer/home/ServiceCard';
import BrowseHelpersCard from '../../../components/customer/home/BrowseHelpersCard';

import { customerCatalogService } from '../../../services/customerCatalogService';
import { customerProfileService } from '../../../services/customerProfileService';
import type {
  CustomerAddress,
  CustomerNotification,
  ServiceCategory,
} from '../../../types/customer';
import { parseApiError } from '../../../utils/apiError';
import { sortCategories } from '../../../utils/catalogOrdering';
import { releaseNavigationFocus } from '../../../utils/navigationFocus';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../constants/theme';
import CustomerAddressModal from '../../../components/customer/address';
import CatalogServiceImage from '../../../components/customer/home/CatalogServiceImage';
import { getServiceImage } from '../../../constants/serviceImages';

const AC_PROMO_IMAGE = require('../../../../assets/images/promotions/ac-service.webp.png');
const HOME_CLEANING_PROMO_IMAGE = require('../../../../assets/images/promotions/home-cleaning-promo-v2.png');
const ERRAND_PROMO_IMAGE = require('../../../../assets/images/promotions/errand-service-promo.png');
const EMERGENCY_PROMO_IMAGE = require('../../../../assets/images/promotions/emergency-help-promo.png');
const SPOTLIGHT_DEEP_CLEANING_IMAGE = require('../../../../assets/images/promotions/spotlight-deep-cleaning.png');
const AC_NOTEWORTHY_IMAGE = require('../../../../assets/images/promotions/ac-service-promo-v2.png');
const ELECTRICAL_NOTEWORTHY_IMAGE = require('../../../../assets/images/promotions/electrical-service-promo.png');
const PLUMBING_NOTEWORTHY_IMAGE = require('../../../../assets/images/promotions/plumbing-service-promo.png');
const MYDOSTH_HOME_BANNER_IMAGE = require('../../../../assets/images/promotions/mydosth-home-banner-v4.png');
import { PromotionalCarousel } from '../../../components/customer/promotions/PromotionalCarousel';
import type {
  PromotionAction,
  PromotionalBannerState,
} from '../../../types/dynamicPromotions';

type ServiceIconName = React.ComponentProps<typeof Ionicons>['name'];

const getCategoryIcon = (name: string): ServiceIconName => {
  const lower = name.toLowerCase();
  if (lower.includes('clean')) return 'sparkles';
  if (lower.includes('handy') || lower.includes('repair') || lower.includes('carpent')) {
    return 'construct-outline';
  }
  if (lower.includes('errand')) return 'bag-handle-outline';
  if (lower.includes('emerg')) return 'medkit-outline';
  return 'briefcase-outline';
};

export default function CustomerHomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const isSearching = searchQuery.trim().length > 0;

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const mainContentY = useRef(0);
  const servicesY = useRef(0);
  const stickySearchHeight = useRef(0);

  const blurTargetRef =
    useRef<React.ComponentRef<typeof View>>(null);

  const [isSearchSticky, setIsSearchSticky] = useState(false);
  const [isBottomNavVisible, setIsBottomNavVisible] = useState(true);
  const lastScrollY = useRef(0);
  const [bottomNavTranslateY] = useState(
    () => new Animated.Value(0)
  );

  const bottomNavHeight = tabStyles.tabBar.height;
  const handleHomeScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const scrollY = Math.max(
      0,
      event.nativeEvent.contentOffset.y
    );

    const stickyThreshold =
      mainContentY.current - stickySearchHeight.current;

    setIsSearchSticky(
      stickyThreshold > 0 && scrollY >= stickyThreshold
    );

    const scrollDifference = scrollY - lastScrollY.current;

    if (scrollY <= 20) {
      setIsBottomNavVisible(true);
      lastScrollY.current = scrollY;
      return;
    }

    if (Math.abs(scrollDifference) >= 10) {
      setIsBottomNavVisible(scrollDifference < 0);
      lastScrollY.current = scrollY;
    }
  };
  const scrollToServices = () => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(
        0,
        mainContentY.current +
        servicesY.current -
        stickySearchHeight.current -
        8
      ),
      animated: true,
    });
  };
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [categoriesError, setCategoriesError] = useState('');
  const catalogRequestIdRef = useRef(0);
  const hasLoadedCategoriesRef = useRef(false);
  const [bannerState, setBannerState] = useState<PromotionalBannerState>({
    status: 'IDLE',
  });
  const bannerRequestIdRef = useRef(0);
  const hasLoadedBannersRef = useRef(false);
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<CustomerAddress | null>(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [notificationsModalVisible, setNotificationsModalVisible] = useState(false);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');

  const navigation = useNavigation<any>();
  useEffect(() => {
    bottomNavTranslateY.stopAnimation();

    if (addressModalVisible || selectedCategory !== null) {
      navigation.setOptions({
        tabBarStyle: { display: 'none' },
      });

      bottomNavTranslateY.setValue(bottomNavHeight + 16);
      return;
    }

    navigation.setOptions({
      tabBarStyle: [
        tabStyles.tabBar,
        {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          transform: [
            { translateY: bottomNavTranslateY },
          ],
        },
      ],
    });

    const animation = Animated.timing(
      bottomNavTranslateY,
      {
        toValue: isBottomNavVisible
          ? 0
          : bottomNavHeight + 16,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }
    );

    animation.start(({ finished }) => {
      if (finished && !isBottomNavVisible) {
        navigation.setOptions({
          tabBarStyle: { display: 'none' },
        });
      }
    });

    return () => animation.stop();
  }, [
    addressModalVisible,
    selectedCategory,
    isBottomNavVisible,
    navigation,
    bottomNavTranslateY,
    bottomNavHeight,
  ]);

  useEffect(() => {
    return () => {
      navigation.setOptions({
        tabBarStyle: tabStyles.tabBar,
      });
    };
  }, [navigation]);


  const loadHomeData = useCallback(async (options?: { isRefresh?: boolean }) => {
    const requestId = ++catalogRequestIdRef.current;
    const bannerRequestId = ++bannerRequestIdRef.current;
    const isRefresh = options?.isRefresh ?? false;

    if (isRefresh) {
      setIsRefreshing(true);
    } else if (!hasLoadedCategoriesRef.current) {
      setIsLoadingCategories(true);
      setCategoriesError('');
    }
    if (!hasLoadedBannersRef.current) {
      setBannerState({ status: 'LOADING' });
    }

    try {
      const [catData, addrData, bannerData] = await Promise.all([
        customerCatalogService.listCategories(),
        customerProfileService.listAddresses().catch(() => [] as CustomerAddress[]),
        customerCatalogService.listPromotionalBanners('CUSTOMER_HOME').catch(() => null),
      ]);

      if (bannerRequestId === bannerRequestIdRef.current) {
        if (bannerData !== null) {
          hasLoadedBannersRef.current = true;
          setBannerState({ status: 'READY', items: bannerData });
        } else if (!hasLoadedBannersRef.current) {
          setBannerState({
            status: 'ERROR',
            message: 'Unable to load promotions.',
          });
        }
      }

      if (requestId !== catalogRequestIdRef.current) {
        return;
      }

      const activeCats = sortCategories(
        catData.filter((c) => c.active)
      );
      hasLoadedCategoriesRef.current = true;
      setCategories(activeCats);
      setCategoriesError('');
      setAddresses(addrData);

      if (addrData.length > 0) {
        const defaultAddr = addrData.find((a) => a.isDefault) || addrData[0];
        setSelectedAddress(defaultAddr);
      } else {
        setSelectedAddress(null);
      }
    } catch (error) {
      if (requestId !== catalogRequestIdRef.current) {
        return;
      }
      if (!hasLoadedCategoriesRef.current) {
        setCategoriesError(parseApiError(error).userMessage);
      }
    } finally {
      if (requestId === catalogRequestIdRef.current) {
        setIsLoadingCategories(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return undefined;

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          BackHandler.exitApp();
          return true;
        }
      );

      return () => subscription.remove();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      setIsBottomNavVisible(true);
      if (hasLoadedCategoriesRef.current) {
        void loadHomeData({ isRefresh: true });
      }

      return () => {
        bottomNavTranslateY.stopAnimation();
        bottomNavTranslateY.setValue(0);

        setIsBottomNavVisible(true);

        navigation.setOptions({
          tabBarStyle: tabStyles.tabBar,
        });
      };
    }, [navigation, bottomNavTranslateY, loadHomeData])
  );
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadHomeData();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadHomeData]);

  const openNotifications = async () => {
    setNotificationsModalVisible(true);
    setIsLoadingNotifications(true);
    setNotificationsError('');

    try {
      const page = await customerProfileService.listNotifications(0, 20);
      setNotifications(page.content);
    } catch (error) {
      setNotificationsError(parseApiError(error).userMessage);
    } finally {
      setIsLoadingNotifications(false);
    }
  };


  const handleAddressSaved = (address: CustomerAddress) => {
    setAddresses((current) => {
      const exists = current.some((item) => item.id === address.id);
      return exists
        ? current.map((item) => (item.id === address.id ? address : item))
        : [...current, address];
    });
    setSelectedAddress(address);
    setAddressModalVisible(false);
  };

  const handleAddressDeleted = (addressId: number) => {
    setAddresses((current) => {
      const updated = current.filter((item) => item.id !== addressId);
      setSelectedAddress((selected) => {
        if (selected?.id !== addressId) return selected;
        return updated.find((item) => item.isDefault) ?? updated[0] ?? null;
      });
      return updated;
    });
  };

  const handleAddressSelected = (address: CustomerAddress) => {
    setSelectedAddress(address);
    setAddressModalVisible(false);
  };

  const navigateToBooking = (
    category?: ServiceCategory,
    taskId?: number
  ) => {
    const target = category ?? categories[0];
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/booking',
      params: {
        ...(target ? { categoryId: String(target.id), categoryName: target.name } : {}),
        ...(target && taskId !== undefined
          ? { taskId: String(taskId) }
          : {}),
        ...(selectedAddress
          ? {
            addressText: `${selectedAddress.addressLine1}, ${selectedAddress.city} ${selectedAddress.postalCode}`,
            latitude: String(selectedAddress.latitude),
            longitude: String(selectedAddress.longitude),
          }
          : {}),
      },
    });
  };
  const handleBannerAction = useCallback(
    (action: PromotionAction) => {
      if (action.type === 'CATEGORY') {
        const target = categories.find(
          (c) => c.id === action.categoryId && c.active
        );
        if (target) {
          setSelectedCategory(target);
        }
        return;
      }
      if (action.type === 'SERVICE') {
        const target = categories.find(
          (c) => c.id === action.categoryId && c.active
        );
        if (target) {
          router.push({
            pathname: '/customer/service-details',
            params: {
              categoryId: String(action.categoryId),
              taskId: String(action.taskId),
            },
          });
        }
        return;
      }
      if (action.type === 'OFFER') {
        router.push({
          pathname: '/customer/booking',
          params: { offerId: action.offerId },
        });
      }
    },
    [categories]
  );

  const filteredCategories = categories.filter((category) => {
    const name = category.name.toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    const searchableName = name.includes('emerg')
      ? `${name} instant help by MyDosth`
      : name;

    return searchableName.includes(query);
  });


  const formattedAddress = selectedAddress
    ? `${selectedAddress.label}: ${selectedAddress.addressLine1}, ${selectedAddress.city}`
    : 'Choose your service location';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        stickyHeaderIndices={
          Platform.OS === 'web' ? undefined : [1]
        }
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onScroll={handleHomeScroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadHomeData({ isRefresh: true })}
          />
        }
      >
        <CustomerHeader
          serviceAddress={formattedAddress}
          onNotificationPress={() => void openNotifications()}
          onLocationPress={() => setAddressModalVisible(true)}
        />

        <View
          style={[
            styles.stickySearchContainer,
            isSearchSticky && styles.stickySearchContainerActive,
            Platform.OS === 'web' && ({
              position: isSearchSticky ? 'sticky' : 'relative',
              top: 0,
              zIndex: 10,
              flexShrink: 0,
            } as unknown as ViewStyle),
          ]}
          onLayout={(event) => {
            stickySearchHeight.current =
              event.nativeEvent.layout.height;
          }}
        >
          {isSearchSticky && (
            <>
              <BlurView
                blurTarget={blurTargetRef}
                intensity={65}
                tint="light"
                blurMethod="dimezisBlurViewSdk31Plus"
                style={styles.stickySearchBlur}
                pointerEvents="none"
              />

              <View
                style={styles.stickySearchTint}
                pointerEvents="none"
              />
            </>
          )}

          <ServiceSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <BlurTargetView
          ref={blurTargetRef}
          style={[
            styles.mainContent,
            { paddingBottom: bottomNavHeight + 24 },
          ]}
          onLayout={(event) => {
            mainContentY.current = event.nativeEvent.layout.y;
          }}
        >
          {!isSearching && (
            <>
              <Text style={styles.pageTitle}>
                What do you need{'\n'}help with?
              </Text>

              <QuickBookingCard
                onBookNowPress={scrollToServices}
              />
            </>
          )}

          <View
            style={styles.servicesHeader}
            onLayout={(event) => {
              servicesY.current = event.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.sectionTitle}>
              {isSearching ? 'Search results' : 'Services'}
            </Text>
            <Text style={styles.hourlyRateLabel}>Hourly rate</Text>
          </View>

          {bannerState.status === 'READY' && bannerState.items.length === 0 ? null : (
            <PromotionalCarousel
              state={bannerState}
              placement="CUSTOMER_HOME"
              onAction={handleBannerAction}
              onRetry={() => void loadHomeData({ isRefresh: true })}
            />
          )}

          {isLoadingCategories ? (
            <View style={localStyles.centerState}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={localStyles.stateText}>Loading services...</Text>
            </View>
          ) : categoriesError ? (
            <View style={localStyles.centerState}>
              <Text style={localStyles.errorText}>{categoriesError}</Text>
              <Pressable onPress={() => void loadHomeData()} style={localStyles.retryButton}>
                <Text style={localStyles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : categories.length === 0 ? (
            <View style={localStyles.centerState}>
              <Text style={localStyles.stateText}>
                No active services available right now.
              </Text>
            </View>
          ) : filteredCategories.length === 0 ? (
            <View style={localStyles.searchEmptyState}>
              <View style={localStyles.searchEmptyIcon}>
                <Ionicons
                  name="search-outline"
                  size={36}
                  color={COLORS.primary}
                />
              </View>

              <Text style={localStyles.searchEmptyTitle}>
                No services found
              </Text>

              <Text style={localStyles.stateText}>
                Try searching with a different keyword.
              </Text>

              <Pressable
                style={localStyles.searchClearButton}
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Text style={localStyles.retryText}>
                  Clear search
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.servicesGrid}>
              {filteredCategories.map((category) => (
                <ServiceCard
                  key={category.id}
                  title={category.name}
                  rate={`₹${Math.round(category.startingHourlyRate)}`}
                  icon={getCategoryIcon(category.name)}
                  imageUrl={category.imageUrl}
                  onPress={() => setSelectedCategory(category)}
                />
              ))}
            </View>
          )}

          {!isSearching && (
            <BrowseHelpersCard
              onPress={() => {
                releaseNavigationFocus();
                router.push('/customer/previous-helpers');
              }}
            />
          )}

          {!isSearching && categories.length > 0 && (
            <>
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionHeaderTitle}>Running Promotions</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.promoScrollContent}
                >
                  {categories.slice(0, 3).map((cat) => {
                    const fallbackImg = getServiceImage(cat.name);
                    const lowerName = cat.name.toLowerCase();
                    const isHomeCleaning = lowerName.includes('clean');
                    const isAcService =
                      lowerName.includes('ac') || lowerName.includes('air condition');
                    const isErrand = lowerName.includes('errand');
                    const isEmergency =
                      lowerName.includes('emerg') || lowerName.includes('instant');
                    return (
                      <Pressable
                        key={`promo-${cat.id}`}
                        style={({ pressed }) => [
                          styles.promoCard,
                          pressed && styles.promoCardPressed,
                        ]}
                        onPress={() => setSelectedCategory(cat)}
                        accessibilityRole="button"
                        accessibilityLabel={`Explore ${cat.name}`}
                      >
                        {isAcService ? (
                          <Image
                            source={AC_PROMO_IMAGE}
                            style={styles.promoBgImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <>
                            {isHomeCleaning ? (
                              <Image
                                source={HOME_CLEANING_PROMO_IMAGE}
                                style={styles.promoBgImage}
                                resizeMode="cover"
                              />
                            ) : isErrand ? (
                              <Image
                                source={ERRAND_PROMO_IMAGE}
                                style={styles.promoBgImage}
                                resizeMode="cover"
                              />
                            ) : isEmergency ? (
                              <Image
                                source={EMERGENCY_PROMO_IMAGE}
                                style={styles.promoBgImage}
                                resizeMode="cover"
                              />
                            ) : (
                              <CatalogServiceImage
                                imageUrl={cat.imageUrl}
                                style={styles.promoBgImage}
                                fallback={
                                  fallbackImg ? (
                                    <Image
                                      source={fallbackImg}
                                      style={styles.promoBgImage}
                                      resizeMode="cover"
                                    />
                                  ) : (
                                    <View style={styles.promoBgImage} />
                                  )
                                }
                              />
                            )}
                            <View style={styles.promoOverlay} />
                            <View style={styles.promoOverlayContent}>
                              <View style={styles.promoBadge}>
                                <Text style={styles.promoBadgeText}>MyDosth</Text>
                              </View>
                              <Text style={styles.promoTitle} numberOfLines={1}>
                                {cat.name}
                              </Text>
                              <Text style={styles.promoDesc} numberOfLines={2}>
                                {cat.description || `Trusted helpers for ${cat.name.toLowerCase()}.`}
                              </Text>
                              <View style={styles.promoCtaRow}>
                                <Text style={styles.promoCtaText}>Book Now</Text>
                                <Ionicons name="arrow-forward" size={14} color="#32145F" />
                              </View>
                            </View>
                          </>
                        )}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.sectionBlock}>
                <Text style={styles.sectionHeaderTitle}>In the Spotlight</Text>
                {(() => {
                  const spotlightCategory =
                    categories.find((c) => c.name.toLowerCase().includes('clean')) ??
                    categories[0];
                  return (
                    <Pressable
                      style={({ pressed }) => [
                        styles.spotlightCard,
                        pressed && styles.spotlightCardPressed,
                      ]}
                      onPress={() => setSelectedCategory(spotlightCategory)}
                      accessibilityRole="button"
                      accessibilityLabel={`In the spotlight: ${spotlightCategory.name}`}
                    >
                      <Image
                        source={SPOTLIGHT_DEEP_CLEANING_IMAGE}
                        style={styles.spotlightBgImage}
                        resizeMode="cover"
                      />
                      <View style={styles.spotlightOverlay} />
                      <View style={styles.spotlightContent}>
                        <View style={styles.spotlightBrand}>
                          <Text style={styles.spotlightBrandText}>MyDosth</Text>
                        </View>
                        <Text style={styles.spotlightTitle}>Deep Cleaning</Text>
                        <Text style={styles.spotlightDesc} numberOfLines={2}>
                          {spotlightCategory.description ||
                            `Verified helpers starting at ₹${spotlightCategory.startingHourlyRate}/hr.`}
                        </Text>
                        <View style={styles.spotlightCta}>
                          <Text style={styles.spotlightCtaText}>Explore Service</Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })()}
              </View>

              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionHeaderTitle}>New and Noteworthy</Text>
                  <Pressable
                    onPress={scrollToServices}
                    accessibilityRole="button"
                    accessibilityLabel="View all services"
                  >
                    <Text style={styles.sectionViewAll}>View All</Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.promoScrollContent}
                >
                  {categories.map((cat) => {
                    const fallbackImg = getServiceImage(cat.name);
                    const lowerName = cat.name.toLowerCase();
                    const isAcService =
                      lowerName.includes('ac') || lowerName.includes('air condition');
                    const isElectrical = lowerName.includes('electric');
                    const isPlumbing = lowerName.includes('plumb');
                    const noteworthyPhoto = isAcService
                      ? AC_NOTEWORTHY_IMAGE
                      : isElectrical
                        ? ELECTRICAL_NOTEWORTHY_IMAGE
                        : isPlumbing
                          ? PLUMBING_NOTEWORTHY_IMAGE
                          : null;
                    return (
                      <Pressable
                        key={`noteworthy-${cat.id}`}
                        style={({ pressed }) => [
                          styles.noteworthyCard,
                          pressed && styles.noteworthyCardPressed,
                        ]}
                        onPress={() => setSelectedCategory(cat)}
                        accessibilityRole="button"
                        accessibilityLabel={`Explore ${cat.name}`}
                      >
                        <View style={styles.noteworthyImageBox}>
                          {noteworthyPhoto ? (
                            <Image
                              source={noteworthyPhoto}
                              style={{ width: '100%', height: '100%' }}
                              resizeMode="cover"
                            />
                          ) : (
                            <CatalogServiceImage
                              imageUrl={cat.imageUrl}
                              style={styles.noteworthyImage}
                              fallback={
                                fallbackImg ? (
                                  <Image
                                    source={fallbackImg}
                                    style={styles.noteworthyImage}
                                    resizeMode="contain"
                                  />
                                ) : (
                                  <Ionicons name="grid-outline" size={28} color="#45247F" />
                                )
                              }
                            />
                          )}
                        </View>
                        <Text style={styles.noteworthyTitle} numberOfLines={1}>
                          {cat.name}
                        </Text>
                        <Text style={styles.noteworthyDesc} numberOfLines={2}>
                          {cat.description || `Explore ${cat.name.toLowerCase()} services.`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <Pressable
                onPress={() => {
                  releaseNavigationFocus();
                  router.push('/customer/booking');
                }}
                accessibilityRole="button"
                accessibilityLabel="Book a Service"
                style={({ pressed }) => [
                  {
                    marginTop: 16,
                    marginBottom: 0,
                    borderRadius: 18,
                    overflow: 'hidden',
                    width: '100%',
                    aspectRatio: 2 / 3,
                  },
                  pressed && { opacity: 0.92 },
                ]}
              >
                <Image
                  source={MYDOSTH_HOME_BANNER_IMAGE}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="contain"
                />
              </Pressable>
            </>
          )}
        </BlurTargetView>
      </ScrollView>

      {/* Subcategory Selection Modal */}
      {selectedCategory && (
        <SubcategorySheet
          key={selectedCategory.id}
          category={selectedCategory}
          onClose={() => setSelectedCategory(null)}
          onSelectTask={(task) => {
            const category = selectedCategory;

            setSelectedCategory(null);
            releaseNavigationFocus();

            router.push({
              pathname: '/customer/service-details',
              params: {
                categoryId: String(category.id),
                taskId: String(task.id),

                ...(selectedAddress
                  ? {
                    addressText: `${selectedAddress.addressLine1}, ${selectedAddress.city} ${selectedAddress.postalCode}`,
                    latitude: String(selectedAddress.latitude),
                    longitude: String(selectedAddress.longitude),
                  }
                  : {}),
              },
            });
          }}
          onContinue={() => {
            const category = selectedCategory;
            setSelectedCategory(null);
            navigateToBooking(category);
          }}
        />
      )}
      <CustomerAddressModal
        visible={addressModalVisible}
        addresses={addresses}
        selectedAddressId={selectedAddress?.id ?? null}
        onClose={() => setAddressModalVisible(false)}
        onAddressSaved={handleAddressSaved}
        onAddressDeleted={handleAddressDeleted}
        onAddressSelected={handleAddressSelected}
      />

      {/* Notifications Modal */}
      <Modal
        visible={notificationsModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setNotificationsModalVisible(false)}
      >
        <View style={localStyles.modalBackdrop}>
          <View style={localStyles.modalSheet}>
            <View style={localStyles.modalHeader}>
              <Text style={localStyles.modalTitle}>Notifications</Text>
              <Pressable onPress={() => setNotificationsModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            <ScrollView style={localStyles.modalScroll} showsVerticalScrollIndicator={false}>
              {isLoadingNotifications ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : notificationsError ? (
                <Text style={localStyles.errorText}>{notificationsError}</Text>
              ) : notifications.length === 0 ? (
                <Text style={localStyles.stateText}>No notifications yet.</Text>
              ) : (
                notifications.map((n) => (
                  <View key={n.id} style={localStyles.notificationItem}>
                    <Text style={localStyles.notificationTitle}>
                      {n.eventType} {n.bookingId ? `· Booking #${n.bookingId}` : ''}
                    </Text>
                    <Text style={localStyles.notificationMeta}>
                      {n.channel} · {n.status} · {new Date(n.createdAt).toLocaleString()}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView >
  );
}
const localStyles = StyleSheet.create({
  // Search empty state styles
  searchEmptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 12,
  },

  searchEmptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchEmptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },

  searchClearButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },

  // Existing styles
  addressActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: SPACING.md,
  },

  editButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#22C55E',
    backgroundColor: '#EAF8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  centerState: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },

  stateText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    textAlign: 'center',
  },

  retryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
  },

  retryText: {
    color: COLORS.primary,
    fontWeight: '600',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },

  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.lg,
    maxHeight: '82%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  modalScroll: {
    flexGrow: 0,
  },

  subHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },

  addressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },

  addressItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  addressInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },

  addressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  addressText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.background,
    color: COLORS.text,
  },

  reverseChoicesContainer: {
    marginTop: SPACING.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
  },
  reverseChoicesTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  reverseChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  reverseChoiceText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },
  useLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
  },

  useLocationText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },

  coordRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  coordInput: {
    flex: 1,
  },

  notificationItem: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    marginBottom: SPACING.sm,
  },

  notificationTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  notificationMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});