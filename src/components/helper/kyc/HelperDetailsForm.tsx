import { useEffect, useState } from 'react';

import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import AppCard from '../../common/AppCard';
import AppButton from '../../common/AppButton';
import AppTextInput from '../../common/AppTextInput';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  SPACING,
} from '../../../constants/theme';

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
  onContinue: (details: HelperDetails) => void;
}

export default function HelperDetailsForm({
  initialMobileNumber,
  initialValues,
  onContinue,
}: HelperDetailsFormProps) {
  const [details, setDetails] = useState<HelperDetails>({
    fullName: initialValues?.fullName ?? '',
    mobileNumber:
      initialValues?.mobileNumber ?? initialMobileNumber,
    dateOfBirth: initialValues?.dateOfBirth ?? '',
    address: initialValues?.address ?? '',
    city: initialValues?.city ?? '',
    state: initialValues?.state ?? '',
    pinCode: initialValues?.pinCode ?? '',
  });

  const [errors, setErrors] = useState<HelperDetailsErrors>({});

  // Synchronize the mobile number when profile/auth data becomes available.
  useEffect(() => {
    if (initialMobileNumber) {
      setDetails((previous) => ({
        ...previous,
        mobileNumber:
          previous.mobileNumber || initialMobileNumber,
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

  const validateForm = (): boolean => {
    const nextErrors: HelperDetailsErrors = {};

    if (!details.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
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
        `${details.dateOfBirth}T00:00:00`,
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (
        Number.isNaN(dob.getTime()) ||
        dob >= today
      ) {
        nextErrors.dateOfBirth =
          'Enter a valid date of birth.';
      }
    }

    if (!details.address.trim()) {
      nextErrors.address = 'Address is required.';
    }

    if (!details.city.trim()) {
      nextErrors.city = 'City is required.';
    }

    if (!details.state.trim()) {
      nextErrors.state = 'State is required.';
    }

    if (!/^\d{6}$/.test(details.pinCode)) {
      nextErrors.pinCode =
        'Enter a valid 6-digit PIN code.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) {
      return;
    }

    onContinue(details);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader
          title="Your details"
          subtitle="Tell us a little about yourself to get started."
        />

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

            <AppTextInput
              label="Date of birth"
              value={details.dateOfBirth}
              onChangeText={(value) =>
                updateField('dateOfBirth', value)
              }
              placeholder="YYYY-MM-DD"
              {...(Platform.OS === 'web'
                ? ({ type: 'date' } as any)
                : {})}
              error={errors.dateOfBirth}
            />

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

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Fixed bottom action */}
      <View style={styles.footer}>
        <AppButton
          title="Continue"
          onPress={handleContinue}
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
    padding: SPACING.lg,
  },

  form: {
    gap: SPACING.md,
  },

  addressInput: {
    height: 90,
    paddingTop: SPACING.md,
  },

  footer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  bottomSpacing: {
    height: SPACING.lg,
  },
});