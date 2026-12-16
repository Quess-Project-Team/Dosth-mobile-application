import React, { useCallback, useEffect, useState, useRef } from 'react';
import { styles } from '../../../styles/customer/customerHome.styles';
import { styles as tabStyles } from '../../../styles/customer/customerTabs.styles';
import { BlurView, BlurTargetView } from 'expo-blur';
import SubcategorySheet from '../../../components/customer/home/SubcategorySheet';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Animated,
  Easing,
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
import AppButton from '../../../components/common/AppButton';

import { customerCatalogService } from '../../../services/customerCatalogService';
import { customerProfileService } from '../../../services/customerProfileService';
import type {
  CustomerAddress,
  CustomerNotification,
  ServiceCategory,
} from '../../../types/customer';
import { parseApiError } from '../../../utils/apiError';
import { sortCategories } from '../../../utils/catalogOrdering';
import { platformAlert } from '../../../utils/platformAlert';
import { releaseNavigationFocus } from '../../../utils/navigationFocus';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../constants/theme';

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
  const [categoriesError, setCategoriesError] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<CustomerAddress | null>(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

  const [newLabel, setNewLabel] = useState('HOME');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostalCode, setNewPostalCode] = useState('');
  const [newLatitude, setNewLatitude] = useState('17.4483');
  const [newLongitude, setNewLongitude] = useState('78.3915');

  const [notificationsModalVisible, setNotificationsModalVisible] = useState(false);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');

  const navigation = useNavigation<any>();
  useFocusEffect(
    useCallback(() => {
      setIsBottomNavVisible(true);

      return () => {
        bottomNavTranslateY.stopAnimation();
        bottomNavTranslateY.setValue(0);

        setIsBottomNavVisible(true);

        navigation.setOptions({
          tabBarStyle: tabStyles.tabBar,
        });
      };
    }, [navigation, bottomNavTranslateY])
  );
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


  const loadHomeData = useCallback(async () => {
    setIsLoadingCategories(true);
    setCategoriesError('');

    try {
      const [catData, addrData] = await Promise.all([
        customerCatalogService.listCategories(),
        customerProfileService.listAddresses().catch(() => [] as CustomerAddress[]),
      ]);

      const activeCats = sortCategories(
        catData.filter((c) => c.active)
      );
      setCategories(activeCats);
      setAddresses(addrData);

      if (addrData.length > 0) {
        const defaultAddr = addrData.find((a) => a.isDefault) || addrData[0];
        setSelectedAddress(defaultAddr);
      } else {
        setSelectedAddress(null);
      }
    } catch (error) {
      setCategoriesError(parseApiError(error).userMessage);
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);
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


  const handleAddAddress = async () => {
    if (isSavingAddress) return;

    const line1 = newLine1.trim();
    const city = newCity.trim();
    const postalCode = newPostalCode.trim();
    const lat = Number(newLatitude);
    const lng = Number(newLongitude);

    if (!line1 || !city || !postalCode) {
      platformAlert.show('Missing fields', 'Please enter address line, city, and postal code.');
      return;
    }
    if (!/^[a-zA-Z\s'-]+$/.test(city)) {
      platformAlert.show('Invalid City', 'Please enter a valid city name without numbers.');
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(postalCode)) {
      platformAlert.show('Invalid Postal Code', 'Please enter a valid 6-digit postal code.');
      return;
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      platformAlert.show('Invalid coordinates', 'Please enter valid latitude and longitude.');
      return;
    }

    setIsSavingAddress(true);

    try {
      const validation = await customerCatalogService.validateLocation({
        latitude: lat,
        longitude: lng,
        addressText: `${line1}, ${city}`,
        postalCode,
      });

      if (!validation.serviceable) {
        platformAlert.show(
          'Outside Service Area',
          validation.message || 'Service is not available at these coordinates.'
        );
        return;
      }

      const existingAddress = addresses.find(
        (address) => address.id === editingAddressId
      );

      const payload = {
        label: newLabel.trim() || 'HOME',
        addressLine1: line1,
        addressLine2: existingAddress?.addressLine2 ?? undefined,
        landmark: existingAddress?.landmark ?? undefined,
        city,
        postalCode,
        latitude: lat,
        longitude: lng,
        isDefault: existingAddress?.isDefault ?? true,
        bookingInstructions: existingAddress?.bookingInstructions ?? undefined,
      };

      if (editingAddressId !== null) {
        await customerProfileService.updateAddress(editingAddressId, payload);
      } else {
        await customerProfileService.createAddress(payload);
      }

      const updatedList = await customerProfileService.listAddresses();
      setAddresses(updatedList);

      const updatedSelectedAddress =
        updatedList.find((address) => address.id === editingAddressId) ??
        updatedList.find((address) => address.isDefault) ??
        updatedList[0] ??
        null;

      setSelectedAddress(updatedSelectedAddress);

      setEditingAddressId(null);
      setNewLabel('HOME');
      setNewLine1('');
      setNewCity('');
      setNewPostalCode('');
    } catch (error) {
      platformAlert.show('Address Error', parseApiError(error).userMessage);
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleEditAddress = (address: CustomerAddress) => {
    setEditingAddressId(address.id);
    setNewLabel(address.label);
    setNewLine1(address.addressLine1);
    setNewCity(address.city);
    setNewPostalCode(address.postalCode);
    setNewLatitude(String(address.latitude));
    setNewLongitude(String(address.longitude));
  };
  const handleDeleteAddress = async (addressId: number) => {
    try {
      await customerProfileService.deleteAddress(addressId);
      const updated = addresses.filter((a) => a.id !== addressId);
      setAddresses(updated);
      if (selectedAddress?.id === addressId) {
        setSelectedAddress(updated[0] ?? null);
      }
    } catch (error) {
      platformAlert.show('Delete Failed', parseApiError(error).userMessage);
    }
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
  const filteredCategories = categories.filter((category) => {
    const name = category.name.toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    const searchableName = name.includes('emerg')
      ? `${name} instant help by dosth`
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
                router.push('/customer/cleaning-helpers');
              }}
            />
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
      {/* Saved Addresses Modal */}
      <Modal
        visible={addressModalVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setAddressModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={localStyles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={localStyles.modalSheet}>
            <View style={localStyles.modalHeader}>
              <Text style={localStyles.modalTitle}>Service Addresses</Text>
              <Pressable onPress={() => setAddressModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            <ScrollView
              style={localStyles.modalScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;

                return (
                  <View
                    key={addr.id}
                    style={[
                      localStyles.addressItem,
                      isSelected && localStyles.addressItemSelected,
                    ]}
                  >
                    <Pressable
                      style={localStyles.addressInfo}
                      onPress={() => {
                        setSelectedAddress(addr);
                        setAddressModalVisible(false);
                      }}
                    >
                      <Text style={localStyles.addressLabel}>
                        {addr.label} {addr.isDefault ? '(Default)' : ''}
                      </Text>

                      <Text style={localStyles.addressText}>
                        {addr.addressLine1}, {addr.city} - {addr.postalCode}
                      </Text>
                    </Pressable>

                    <View style={localStyles.addressActions}>
                      <Pressable
                        style={localStyles.editButton}
                        onPress={() => handleEditAddress(addr)}
                        hitSlop={8}
                      >
                        <Ionicons name="pencil-outline" size={19} color="#22C55E" />
                      </Pressable>

                      <Pressable
                        style={localStyles.deleteButton}
                        onPress={() => void handleDeleteAddress(addr.id)}
                        hitSlop={8}
                      >
                        <Ionicons name="trash-outline" size={19} color="#EF4444" />
                      </Pressable>
                    </View>
                  </View>
                );
              })}

              <Text style={localStyles.subHeading}>
                {editingAddressId !== null ? 'Edit Address' : 'Add New Address'}
              </Text>

              <TextInput
                style={localStyles.input}
                placeholder="Label (e.g. HOME, WORK)"
                value={newLabel}
                onChangeText={setNewLabel}
              />
              <TextInput
                style={localStyles.input}
                placeholder="Address line 1 (House, street, area)"
                value={newLine1}
                onChangeText={setNewLine1}
              />
              <TextInput
                style={localStyles.input}
                placeholder="City"
                value={newCity}
                onChangeText={(value) => {
                  setNewCity(value.replace(/[^a-zA-Z\s'-]/g, ''));
                }}
                autoCapitalize="words"
              />
              <TextInput
                style={localStyles.input}
                placeholder="Postal code"
                value={newPostalCode}
                onChangeText={(value) => {
                  setNewPostalCode(value.replace(/\D/g, '').slice(0, 6));
                }}
                keyboardType="number-pad"
                maxLength={6}
              />
              {false && (
                <View style={localStyles.coordRow}>
                  <TextInput
                    style={[localStyles.input, localStyles.coordInput]}
                    placeholder="Latitude"
                    value={newLatitude}
                    onChangeText={setNewLatitude}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[localStyles.input, localStyles.coordInput]}
                    placeholder="Longitude"
                    value={newLongitude}
                    onChangeText={setNewLongitude}
                    keyboardType="numeric"
                  />
                </View>
              )}

              <AppButton
                title={editingAddressId !== null ? 'Update Address' : 'Validate & Save Address'}
                onPress={() => void handleAddAddress()}
                loading={isSavingAddress}
                disabled={isSavingAddress}
                fullWidth
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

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