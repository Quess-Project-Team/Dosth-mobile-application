import { useEffect, useRef, useState } from 'react';

import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';

import AppCard from '../HelperCard';
import AppButton from '../HelperButton';
import AppTextInput from '../HelperTextInput';
import SectionHeader from '../../common/SectionHeader';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
} from '../../../constants/theme';

import DateTimePicker from '@react-native-community/datetimepicker';

export interface HelperDetails {
  fullName: string;
  mobileNumber: string;
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}

type HelperDetailsErrors = Partial<
  Record<keyof HelperDetails, string>
>;

interface HelperDetailsFormProps {
  initialMobileNumber: string;
  initialValues?: Partial<HelperDetails>;
  isSubmitting?: boolean;
  serverErrors?: Partial<Record<keyof HelperDetails, string>>;
  onContinue: (details: HelperDetails) => void;
}

const normalizeIndianTenDigits = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(-10);
};

export default function HelperDetailsForm({
  initialMobileNumber,
  initialValues,
  isSubmitting = false,
  serverErrors,
  onContinue,
}: HelperDetailsFormProps) {
  const [details, setDetails] = useState<HelperDetails>({
    fullName: initialValues?.fullName ?? '',
    mobileNumber: normalizeIndianTenDigits(
      initialValues?.mobileNumber ?? initialMobileNumber
    ),
    dateOfBirth: initialValues?.dateOfBirth ?? '',
    address: initialValues?.address ?? '',
    city: initialValues?.city ?? '',
    state: initialValues?.state ?? '',
    pinCode: initialValues?.pinCode ?? '',
  });

  const [errors, setErrors] =
    useState<HelperDetailsErrors>({});

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date>(
    initialValues?.dateOfBirth
      ? new Date(initialValues.dateOfBirth + 'T00:00:00')
      : new Date(2000, 0, 1),
  );

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    if (initialValues) {
      setDetails((previous) => ({
        fullName: initialValues.fullName ?? previous.fullName,
        mobileNumber: normalizeIndianTenDigits(
          initialValues.mobileNumber ?? initialMobileNumber ?? previous.mobileNumber
        ),
        dateOfBirth: initialValues.dateOfBirth ?? previous.dateOfBirth,
        address: initialValues.address ?? previous.address,
        city: initialValues.city ?? previous.city,
        state: initialValues.state ?? previous.state,
        pinCode: initialValues.pinCode ?? previous.pinCode,
      }));
      if (initialValues.dateOfBirth) {
        const parsed = new Date(initialValues.dateOfBirth + 'T00:00:00');
        if (!Number.isNaN(parsed.getTime())) {
          setSelectedDate(parsed);
        }
      }
    }
  }, [initialValues, initialMobileNumber]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  useEffect(() => {
    if (initialMobileNumber) {
      setDetails((previous) => ({
        ...previous,
        mobileNumber:
          previous.mobileNumber || normalizeIndianTenDigits(initialMobileNumber),
      }));
    }
  }, [initialMobileNumber]);

  const updateField = (
    field: keyof HelperDetails,
    value: string,
  ) => {
    setDetails((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (dateString: string): string => {
    if (!dateString) return '';

    const [year, month, day] = dateString.split('-');

    return `${day}/${month}/${year}`;
  };

  const handleNativeDateChange = (
    event: any,
    date?: Date,
  ) => {
    if (Platform.OS !== 'ios') {
      setShowDatePicker(false);
    }

    if (date && event.type !== 'dismissed') {
      setSelectedDate(date);
      updateField('dateOfBirth', formatDate(date));
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: HelperDetailsErrors = {};

    const collapsedFullName = details.fullName.trim().replace(/\s+/g, ' ');
    if (!collapsedFullName) {
      nextErrors.fullName = 'Full name is required.';
    } else if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(collapsedFullName)) {
      nextErrors.fullName = 'Full name must contain alphabets only.';
    }

    if (!/^\d{10}$/.test(details.mobileNumber)) {
      nextErrors.mobileNumber =
        'Enter a valid 10-digit mobile number.';
    }

    if (!details.dateOfBirth) {
      nextErrors.dateOfBirth =
        'Date of birth is required.';
    } else {
      const dob = new Date(
        details.dateOfBirth + 'T00:00:00',
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const minAdultDob = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate(),
      );

      if (
        Number.isNaN(dob.getTime()) ||
        dob >= today
      ) {
        nextErrors.dateOfBirth =
          'Enter a valid date of birth.';
      } else if (dob > minAdultDob) {
        nextErrors.dateOfBirth =
          'Helper must be at least 18 years old.';
      }
    }

    if (!details.address.trim()) {
      nextErrors.address = 'Address is required.';
    }

    const trimmedCity = details.city.trim();

    if (!trimmedCity) {
      nextErrors.city = 'City is required.';
    } else if (!/^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u.test(trimmedCity)) {
      nextErrors.city =
        'Enter a valid city name. Numbers and special characters are not allowed.';
    }

    const trimmedState = details.state.trim();

    if (!trimmedState) {
      nextErrors.state = 'State is required.';
    } else if (!/^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u.test(trimmedState)) {
      nextErrors.state =
        'Enter a valid state name. Numbers and special characters are not allowed.';
    }
    if (!/^[1-9]\d{5}$/.test(details.pinCode)) {
      nextErrors.pinCode =
        'Enter a valid 6-digit Indian PIN code (cannot start with 0).';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) return;

    onContinue(details);
  };

  const renderDateOfBirthPicker = () => {
    // WEB: Browser-native calendar
    if (Platform.OS === 'web') {
      return (
        <View style={styles.dateFieldContainer}>
          <Text style={styles.inputLabel}>Date of birth</Text>

          <View
            style={[
              styles.webDatePickerWrapper,
              errors.dateOfBirth && styles.datePickerError,
            ]}
          >
            <input
              type="date"
              value={details.dateOfBirth}
              max={formatDate(new Date())}
              min="1900-01-01"
              onChange={(event) => {
                updateField(
                  'dateOfBirth',
                  event.target.value,
                );
              }}
              style={{
                width: '100%',
                height: 52,
                padding: '0 14px',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                color: COLORS.text,
                fontSize: 14,
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            />
          </View>

          {errors.dateOfBirth && (
            <Text style={styles.dateErrorText}>
              {errors.dateOfBirth}
            </Text>
          )}
        </View>
      );
    }

    // MOBILE: Native date picker
    return (
      <View style={styles.dateFieldContainer}>
        <Text style={styles.inputLabel}>Date of birth</Text>

        <TouchableOpacity
          style={[
            styles.datePickerButton,
            errors.dateOfBirth && styles.datePickerError,
          ]}
          activeOpacity={0.75}
          onPress={() => setShowDatePicker(true)}
        >
          <View style={styles.datePickerContent}>
            <View style={styles.dateIconContainer}>
              <View style={styles.calendarIcon}>
                <View style={styles.calendarTop} />
                <View style={styles.calendarDots}>
                  <View style={styles.calendarDot} />
                  <View style={styles.calendarDot} />
                  <View style={styles.calendarDot} />
                  <View style={styles.calendarDot} />
                </View>
              </View>
            </View>

            <View style={styles.dateTextContainer}>
              <Text
                style={[
                  styles.dateValue,
                  !details.dateOfBirth && styles.datePlaceholder,
                ]}
              >
                {details.dateOfBirth
                  ? formatDisplayDate(details.dateOfBirth)
                  : 'Select your date of birth'}
              </Text>

              <Text style={styles.dateHint}>
                Tap to select your birth date
              </Text>
            </View>
          </View>

          <View style={styles.datePickerArrow}>
            <Text style={styles.datePickerArrowText}>›</Text>
          </View>
        </TouchableOpacity>

        {errors.dateOfBirth && (
          <Text style={styles.dateErrorText}>
            {errors.dateOfBirth}
          </Text>
        )}

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={
              Platform.OS === 'ios'
                ? 'spinner'
                : 'calendar'
            }
            maximumDate={new Date()}
            minimumDate={new Date(1900, 0, 1)}
            onChange={handleNativeDateChange}
          />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <SectionHeader
            title="Your details"
            subtitle="Tell us a little about yourself to get started."
          />

          {/* Personal Information */}
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <View style={styles.sectionIconInner} />
            </View>

            <View style={styles.sectionHeadingText}>
              <View style={styles.sectionTitleRow}>
                <View>
                  <Text style={styles.sectionTitle}>
                    Personal information
                  </Text>
                  <Text style={styles.sectionSubtitle}>
                    Your basic identity details
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <AppCard>
            <View style={styles.form}>
              <AppTextInput
                label="Full name"
                placeholder="Enter your full name"
                value={details.fullName}
                onChangeText={(value) =>
                  updateField('fullName', value)
                }
                autoCapitalize="words"
                error={errors.fullName}
              />

              <AppTextInput
                label="Mobile number"
                placeholder="Enter your 10-digit mobile number"
                value={details.mobileNumber}
                onChangeText={(value) =>
                  updateField(
                    'mobileNumber',
                    value.replace(/\D/g, '').slice(0, 10),
                  )
                }
                keyboardType="phone-pad"
                maxLength={10}
                error={errors.mobileNumber}
              />

              {renderDateOfBirthPicker()}
            </View>
          </AppCard>

          {/* Address Information */}
          <View style={[styles.sectionHeading, styles.addressHeading]}>
            <View style={styles.sectionIcon}>
              <View style={styles.sectionIconInner} />
            </View>

            <View style={styles.sectionHeadingText}>
              <Text style={styles.sectionTitle}>
                Address information
              </Text>
              <Text style={styles.sectionSubtitle}>
                Where you currently reside
              </Text>
            </View>
          </View>

          <AppCard>
            <View style={styles.form}>
              <AppTextInput
                label="Complete address"
                placeholder="House number, street, locality"
                value={details.address}
                onChangeText={(value) =>
                  updateField('address', value)
                }
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={styles.addressInput}
                error={errors.address}
              />

              <AppTextInput
                label="City"
                placeholder="Enter your city"
                value={details.city}
                onChangeText={(value) =>
                  updateField('city', value)
                }
                autoCapitalize="words"
                error={errors.city}
              />

              <AppTextInput
                label="State"
                placeholder="Enter your state"
                value={details.state}
                onChangeText={(value) =>
                  updateField('state', value)
                }
                autoCapitalize="words"
                error={errors.state}
              />

              <AppTextInput
                label="PIN code"
                placeholder="Enter your 6-digit PIN code"
                value={details.pinCode}
                onChangeText={(value) =>
                  updateField(
                    'pinCode',
                    value.replace(/\D/g, '').slice(0, 6),
                  )
                }
                keyboardType="number-pad"
                maxLength={6}
                error={errors.pinCode}
              />
            </View>
          </AppCard>

          {/* Privacy Note */}
          <View style={styles.privacyNote}>
            <View style={styles.privacyIndicator} />

            <View style={styles.privacyTextContainer}>
              <Text style={styles.privacyTitle}>
                Your information is safe
              </Text>
              <Text style={styles.privacyDescription}>
                Your details are used to set up your helper profile.
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Fixed Bottom Action */}
      <View style={styles.footer}>
        {Object.values(errors).some(Boolean) ? (
          <Text style={styles.footerError} accessibilityRole="alert">
            Please correct the fields marked in red.
          </Text>
        ) : null}

        <AppButton
          title="Continue"
          onPress={handleContinue}
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
          size="large"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  sectionHeadingText: {
    flex: 1,
  },

  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  sectionIconInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },

  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },

  addressHeading: {
    marginTop: SPACING.xl,
  },

  form: {
    gap: SPACING.md,
  },

  addressInput: {
    height: 90,
    paddingTop: SPACING.md,
  },

  /* DOB Picker */
  dateFieldContainer: {
    gap: 8,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  webDatePickerWrapper: {
    minHeight: 54,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },

  datePickerButton: {
    minHeight: 66,
    paddingHorizontal: SPACING.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  datePickerError: {
    borderColor: COLORS.error,
  },

  datePickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },

  dateIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  calendarIcon: {
    width: 17,
    height: 17,
    borderWidth: 1.6,
    borderColor: COLORS.primary,
    borderRadius: 4,
    overflow: 'hidden',
  },

  calendarTop: {
    height: 4,
    backgroundColor: COLORS.primary,
  },

  calendarDots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 3,
  },

  calendarDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.primary,
  },

  dateTextContainer: {
    flex: 1,
  },

  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },

  datePlaceholder: {
    color: COLORS.textTertiary,
    fontWeight: '500',
  },

  dateHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  datePickerArrow: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  datePickerArrowText: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },

  dateErrorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 2,
  },

  /* Privacy Note */
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  privacyIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginTop: 5,
  },

  privacyTextContainer: {
    flex: 1,
  },

  privacyTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },

  privacyDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },

  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  footerError: {
    color: COLORS.error,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  bottomSpacing: {
    height: SPACING.lg,
  },
});