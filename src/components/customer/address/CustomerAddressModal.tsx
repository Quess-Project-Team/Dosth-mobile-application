import React, { useState } from 'react';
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
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';

import AppButton from '../../common/AppButton';

import { customerCatalogService } from '../../../services/customerCatalogService';
import { customerProfileService } from '../../../services/customerProfileService';
import api from '../../../services/api';

import type { CustomerAddress } from '../../../types/customer';

import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';
import AppDialogHost from '../../common/AppDialogHost';

type ReverseGeocodePlace = {
  placeId: string;
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
  attributions: {
    provider: string;
    uri: string;
  }[];
};

type ReverseGeocodeResponse = {
  provider: string;
  results: ReverseGeocodePlace[];
  ambiguous: boolean;
  resultStatus: string;
};

interface CustomerAddressModalProps {
  visible: boolean;
  addresses: CustomerAddress[];
  selectedAddressId?: number | null;

  onClose: () => void;

  onAddressSaved: (address: CustomerAddress) => void;

  onAddressDeleted: (addressId: number) => void;

  onAddressSelected?: (address: CustomerAddress) => void;
}

export default function CustomerAddressModal({
  visible,
  addresses,
  selectedAddressId,
  onClose,
  onAddressSaved,
  onAddressDeleted,
  onAddressSelected,
}: CustomerAddressModalProps) {
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

  const [newLabel, setNewLabel] = useState('HOME');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostalCode, setNewPostalCode] = useState('');
  const [newLatitude, setNewLatitude] = useState('');
  const [newLongitude, setNewLongitude] = useState('');

  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);

  const resetForm = () => {
    setEditingAddressId(null);
    setNewLabel('HOME');
    setNewLine1('');
    setNewCity('');
    setNewPostalCode('');
    setNewLatitude('');
    setNewLongitude('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // --------------------------------------------------
  // GPS + Reverse Geocoding
  // --------------------------------------------------

  const handleUseCurrentLocation = async () => {
    if (isLocating || isSavingAddress) return;

    setIsLocating(true);

    try {
      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        platformAlert.warning(
          'Location Services Disabled',
          'Please enable your device location services and try again.'
        );
        return;
      }

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        platformAlert.warning(
          'Location Permission Required',
          'Allow MyDosth to access your location to fill your service address.'
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const {
        latitude,
        longitude,
        accuracy,
      } = position.coords;

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error('Invalid GPS coordinates.');
      }

      // Use the backend reverse-geocoding API.
      const response = await api.post<ReverseGeocodeResponse>(
        '/maps/reverse-geocode',
        {
          latitude,
          longitude,
        }
      );

      const places = Array.isArray(response.data?.results)
        ? response.data.results
        : [];

      const validPlaces = places.filter(
        (place) =>
          typeof place.formattedAddress === 'string' &&
          place.formattedAddress.trim().length > 0
      );

      if (validPlaces.length === 0) {
        platformAlert.warning(
          'Address Not Found',
          'Your GPS position was detected, but no readable address was returned. Please enter your address manually.'
        );
        return;
      }

      // Prefer a specific result rather than a broad locality match.
      const bestPlace = validPlaces[0];

      let nativeAddress: Location.LocationGeocodedAddress | null = null;

      try {
        const nativeResults = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        nativeAddress = nativeResults[0] ?? null;
      } catch {
        // Backend formatted address remains the fallback.
      }

      // Split the backend's formatted address into readable components.
      // The backend response contract remains unchanged: it still returns
      // formattedAddress, and no backend endpoint or payload is modified.
      const addressParts = bestPlace.formattedAddress
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);

      const postalMatch =
        bestPlace.formattedAddress.match(/\b[1-9][0-9]{5}\b/);

      const postalCode =
        nativeAddress?.postalCode ||
        postalMatch?.[0] ||
        '';

      // Prefer the device geocoder's structured locality fields. If those
      // are unavailable, infer the city from the formatted address after
      // removing the postal code and trailing country component.
      const cityCandidates = [
        nativeAddress?.city,
        nativeAddress?.district,
        nativeAddress?.subregion,
      ].filter(
        (value): value is string =>
          typeof value === 'string' && value.trim().length > 0
      );

      const partsWithoutPostal = addressParts.filter(
        (part) => !postalCode || !part.includes(postalCode)
      );

      const country = nativeAddress?.country?.trim().toLowerCase();
      const fallbackParts =
        country &&
        partsWithoutPostal[partsWithoutPostal.length - 1]?.toLowerCase() === country
          ? partsWithoutPostal.slice(0, -1)
          : partsWithoutPostal;

      const fallbackCity =
        country && fallbackParts.length >= 2
          ? fallbackParts[fallbackParts.length - 2]
          : fallbackParts.length >= 3
            ? fallbackParts[fallbackParts.length - 3]
            : fallbackParts[fallbackParts.length - 1] || '';

      const city = cityCandidates[0] || fallbackCity;

      // Address Line 1 has no separate state/country fields in the current
      // mobile form/API payload, so retain those components. Remove only
      // the city and postal code because they have their own fields.
      const excludedComponents = new Set(
        [city, postalCode]
          .filter(Boolean)
          .map((value) => value.trim().toLocaleLowerCase())
      );

      const line1Parts = addressParts
        .map((part) =>
          postalCode
            ? part.replace(
                new RegExp(`\\b${postalCode}\\b`, 'g'),
                ''
              ).trim()
            : part
        )
        .filter(
          (part) =>
            part.length > 0 &&
            !excludedComponents.has(part.toLocaleLowerCase())
        );

      // Remove exact duplicate components without changing their order.
      const addressLine1 = [...new Set(line1Parts)].join(', ');

      setNewLine1(addressLine1);
      setNewCity(city);
      setNewPostalCode(postalCode);

      // Preserve actual device GPS coordinates.
      setNewLatitude(String(latitude));
      setNewLongitude(String(longitude));

      platformAlert.success(
        'Address Filled',
        `Your address fields have been filled from your current location${
          typeof accuracy === 'number'
            ? ` (estimated accuracy: about ${Math.round(accuracy)} m)`
            : ''
        }. Please verify the address before saving.`
      );
    } catch (error) {
      console.warn('Customer GPS/reverse-geocoding failed:', error);

      const status = (
        error as { response?: { status?: number } }
      )?.response?.status;

      platformAlert.error(
        'Unable to Fill Address',
        status === 503
          ? 'The address lookup service is temporarily unavailable. Please try again later or enter your address manually.'
          : 'We could not determine your current address. Check your GPS signal and permissions, then try again.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  // --------------------------------------------------
  // Add / Update Address
  // --------------------------------------------------

  const handleSaveAddress = async () => {
    if (isSavingAddress) return;

    const line1 = newLine1.trim();
    const city = newCity.trim();
    const postalCode = newPostalCode.trim();

    const latitude = Number(newLatitude);
    const longitude = Number(newLongitude);

    if (!line1 || !city || !postalCode) {
      platformAlert.warning(
        'Missing Fields',
        'Please enter address line, city and postal code.'
      );
      return;
    }

    if (!/^[a-zA-Z\s'-]+$/.test(city)) {
      platformAlert.warning(
        'Invalid City',
        'Please enter a valid city name without numbers.'
      );
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(postalCode)) {
      platformAlert.warning(
        'Invalid Postal Code',
        'Please enter a valid 6-digit postal code.'
      );
      return;
    }

    if (
      !newLatitude.trim() ||
      !newLongitude.trim() ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      platformAlert.warning(
        'Location Required',
        'Please use your current location to fill valid coordinates before saving.'
      );
      return;
    }

    setIsSavingAddress(true);

    try {
      // Validate serviceability before saving.
      const validation =
        await customerCatalogService.validateLocation({
          latitude,
          longitude,
          addressText: `${line1}, ${city}`,
          postalCode,
        });

      if (!validation.serviceable) {
        platformAlert.warning(
          'Outside Service Area',
          validation.message ||
            'MyDosth services are not available at these coordinates.'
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
        latitude,
        longitude,
        isDefault: existingAddress?.isDefault ?? true,
        bookingInstructions:
          existingAddress?.bookingInstructions ?? undefined,
      };

      if (editingAddressId !== null) {
        await customerProfileService.updateAddress(
          editingAddressId,
          payload
        );
      } else {
        await customerProfileService.createAddress(payload);
      }

      // Fetch the authoritative saved address list.
      const updatedAddresses =
        await customerProfileService.listAddresses();

      const savedAddress =
        updatedAddresses.find(
          (address) => address.id === editingAddressId
        ) ??
        updatedAddresses.find(
          (address) =>
            address.addressLine1 === line1 &&
            address.city === city &&
            address.postalCode === postalCode
        );

      if (!savedAddress) {
        throw new Error(
          'Address was saved, but could not be retrieved. Please refresh your addresses.'
        );
      }

      onAddressSaved(savedAddress);

      resetForm();
    } catch (error) {
      platformAlert.error(
        'Address Error',
        parseApiError(error).userMessage
      );
    } finally {
      setIsSavingAddress(false);
    }
  };

  // --------------------------------------------------
  // Edit Address
  // --------------------------------------------------

  const handleEditAddress = (address: CustomerAddress) => {
    setEditingAddressId(address.id);

    setNewLabel(address.label);
    setNewLine1(address.addressLine1);
    setNewCity(address.city);
    setNewPostalCode(address.postalCode);

    setNewLatitude(String(address.latitude));
    setNewLongitude(String(address.longitude));
  };

  // --------------------------------------------------
  // Delete Address
  // --------------------------------------------------

  const handleDeleteAddress = async (addressId: number) => {
    if (isDeletingAddress) return;

    setIsDeletingAddress(true);

    try {
      await customerProfileService.deleteAddress(addressId);

      onAddressDeleted(addressId);

      if (editingAddressId === addressId) {
        resetForm();
      }
    } catch (error) {
      platformAlert.error(
        'Delete Failed',
        parseApiError(error).userMessage
      );
    } finally {
      setIsDeletingAddress(false);
    }
  };

  // --------------------------------------------------
  // Select Saved Address
  // --------------------------------------------------

  const handleSelectAddress = (address: CustomerAddress) => {
    onAddressSelected?.(address);
    onClose();
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={localStyles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={localStyles.modalSheet}>
          <View style={localStyles.dragHandle} />
          <View style={localStyles.modalHeader}>
            <Text style={localStyles.modalTitle}>
              Service address
            </Text>

            <Pressable
              style={localStyles.closeButton}
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close address modal"
            >
              <Ionicons
                name="close"
                size={20}
                color="#151629"
              />
            </Pressable>
          </View>

          <ScrollView
            style={localStyles.modalScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Saved addresses */}

            {addresses.map((address) => {
              const isSelected =
                selectedAddressId === address.id;

              return (
                <View
                  key={address.id}
                  style={[
                    localStyles.addressItem,
                    isSelected &&
                      localStyles.addressItemSelected,
                  ]}
                >
                  <Pressable
                    style={localStyles.addressInfo}
                    onPress={() => handleSelectAddress(address)}
                  >
                    <View style={localStyles.addressLabelRow}>
                      <View
                        style={[
                          localStyles.radioOuter,
                          isSelected && localStyles.radioOuterSelected,
                        ]}
                      >
                        {isSelected ? <View style={localStyles.radioInner} /> : null}
                      </View>
                      <Text style={localStyles.addressLabel}>
                        {address.label}
                        {address.isDefault ? ' (Default)' : ''}
                      </Text>
                    </View>

                    <Text style={localStyles.addressText}>
                      {address.addressLine1}, {address.city} -{' '}
                      {address.postalCode}
                    </Text>
                  </Pressable>

                  <View style={localStyles.addressActions}>
                    <Pressable
                      style={localStyles.editButton}
                      onPress={() => handleEditAddress(address)}
                      hitSlop={8}
                      accessibilityLabel="Edit address"
                    >
                      <Ionicons
                        name="pencil-outline"
                        size={18}
                        color="#151629"
                      />
                    </Pressable>

                    <Pressable
                      style={localStyles.deleteButton}
                      onPress={() =>
                        void handleDeleteAddress(address.id)
                      }
                      hitSlop={8}
                      disabled={isDeletingAddress}
                      accessibilityLabel="Delete address"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#C62828"
                      />
                    </Pressable>
                  </View>
                </View>
              );
            })}

            {/* Address form */}

            <Text style={localStyles.subHeading}>
              {editingAddressId !== null
                ? 'Edit Address'
                : 'Add New Address'}
            </Text>

            <TextInput
              style={localStyles.input}
              placeholder="Label (e.g. HOME, WORK)"
              placeholderTextColor={COLORS.textSecondary}
              value={newLabel}
              onChangeText={setNewLabel}
              autoCapitalize="characters"
            />

            <TextInput
              style={localStyles.input}
              placeholder="Address line 1 (House, street, area)"
              placeholderTextColor={COLORS.textSecondary}
              value={newLine1}
              onChangeText={setNewLine1}
              multiline
            />

            <TextInput
              style={localStyles.input}
              placeholder="City"
              placeholderTextColor={COLORS.textSecondary}
              value={newCity}
              onChangeText={(value) =>
                setNewCity(
                  value.replace(/[^a-zA-Z\s'-]/g, '')
                )
              }
              autoCapitalize="words"
            />

            <TextInput
              style={localStyles.input}
              placeholder="Postal code"
              placeholderTextColor={COLORS.textSecondary}
              value={newPostalCode}
              onChangeText={(value) =>
                setNewPostalCode(
                  value.replace(/\D/g, '').slice(0, 6)
                )
              }
              keyboardType="number-pad"
              maxLength={6}
            />

            {/* GPS button */}

            <Pressable
              style={localStyles.useLocationButton}
              onPress={() =>
                void handleUseCurrentLocation()
              }
              disabled={isLocating || isSavingAddress}
              accessibilityRole="button"
            >
              {isLocating ? (
                <ActivityIndicator
                  size="small"
                  color="#151629"
                />
              ) : (
                <Ionicons
                  name="locate-outline"
                  size={18}
                  color="#151629"
                />
              )}

              <Text style={localStyles.useLocationText}>
                {isLocating
                  ? 'Getting location...'
                  : 'Use current location'}
              </Text>
            </Pressable>

            {/* Coordinates intentionally hidden from customers */}

            <AppButton
              title={
                editingAddressId !== null
                  ? 'Update Address'
                  : 'Validate & Save Address'
              }
              onPress={() => void handleSaveAddress()}
              loading={isSavingAddress}
              disabled={isSavingAddress || isLocating}
              fullWidth
              style={localStyles.saveAddressButton}
            />

            {editingAddressId !== null && (
              <Pressable
                style={localStyles.cancelEditButton}
                onPress={resetForm}
              >
                <Text style={localStyles.cancelEditText}>
                  Cancel Editing
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      <AppDialogHost />
    </Modal>
  );
}

// --------------------------------------------------
// Styles
// --------------------------------------------------

const localStyles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },

  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    paddingBottom: SPACING.lg,
    maxHeight: '85%',
  },

  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 12,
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
    color: '#151629',
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalScroll: {
    flexGrow: 0,
  },

  addressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    marginBottom: SPACING.sm,
  },

  addressItemSelected: {
    borderColor: '#FFE082',
    backgroundColor: '#FFF2C2',
  },

  addressInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },

  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  radioOuterSelected: {
    borderColor: '#FFC619',
    borderWidth: 2,
  },

  radioInner: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FFC619',
  },

  addressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#151629',
  },

  addressText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  addressActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  editButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F7D7D0',
    backgroundColor: '#FCEFEB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  subHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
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

  useLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },

  useLocationText: {
    color: '#151629',
    fontSize: 14,
    fontWeight: '600',
  },

  saveAddressButton: {
    backgroundColor: '#FFC619',
    borderRadius: 12,
  },

  cancelEditButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },

  cancelEditText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});