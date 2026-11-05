
import React, { useState } from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';

import { useAuth } from '../../context/authContext';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { requestOtp } = useAuth();

  // Allow only digits and limit the number to 10 digits.
  const handlePhoneChange = (value: string) => {
    setPhoneNumber(value.replace(/\D/g, '').slice(0, 10));
  };

  // Preserve the existing OTP request and navigation flow.
  const handleRequestOtp = async () => {
    if (isSubmitting) {
      return;
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      Alert.alert(
        'Invalid number',
        'Enter a valid 10-digit phone number.'
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await requestOtp(phoneNumber);

      router.push({
        pathname: '/(auth)/otp',
        params: {
          phoneNumber,
          role,
        },
      });
    } catch {
      Alert.alert(
        'Error',
        'Unable to request OTP. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Dosth Branding */}
            <Text style={styles.brandName}>
              Dosth
            </Text>

            {/* Main Heading */}
            <Text style={styles.title}>
              Trusted help,{'\n'}by the hour.
            </Text>

            <Text style={styles.subtitle}>
              Verified helpers nearby. See the price
              before you book. Pay online.
            </Text>

            {/* Customer / Helper Role Selection */}
            <View style={styles.roleContainer}>
              <Pressable
                style={[
                  styles.roleButton,
                  role === 'CUSTOMER' && styles.selectedRole,
                ]}
                onPress={() => setRole('CUSTOMER')}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: role === 'CUSTOMER',
                }}
                accessibilityLabel="I need help"
              >
                <Text
                  style={[
                    styles.roleText,
                    role === 'CUSTOMER' &&
                      styles.selectedRoleText,
                  ]}
                >
                  I need help
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.roleButton,
                  role === 'HELPER' && styles.selectedRole,
                ]}
                onPress={() => setRole('HELPER')}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: role === 'HELPER',
                }}
                accessibilityLabel="I am a helper"
              >
                <Text
                  style={[
                    styles.roleText,
                    role === 'HELPER' &&
                      styles.selectedRoleText,
                  ]}
                >
                  I am a helper
                </Text>
              </Pressable>
            </View>

            {/* Mobile Number */}
            <Text style={styles.inputLabel}>
              Mobile number
            </Text>

            <View style={styles.phoneInputRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>
                  +91
                </Text>
              </View>

              <View style={styles.phoneInputWrapper}>
                <AppTextInput
                  style={styles.phoneInput}
                  placeholder="10-digit number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phoneNumber}
                  onChangeText={handlePhoneChange}
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  accessibilityLabel="Mobile number"
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              We will send a 6-digit code by SMS.
            </Text>
          </View>

          {/* Bottom Action */}
          <View style={styles.footer}>
            <AppButton
              title="Send code"
              onPress={handleRequestOtp}
              variant="primary"
              size="medium"
              loading={isSubmitting}
              fullWidth
              style={styles.sendCodeButton}
            />

            <Text style={styles.termsText}>
              By continuing you accept the Terms and
              Privacy Policy.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardView: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  brandName: {
    fontSize: 23,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.primary,
    marginBottom: 56,
  },

  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  subtitle: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },

  roleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  roleButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
  },

  selectedRole: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  roleText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },

  selectedRoleText: {
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  inputLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  countryCode: {
    width: 72,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countryCodeText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  // Keep AppTextInput aligned beside the +91 country code.
  phoneInputWrapper: {
    flex: 1,
    minWidth: 0,
  },

  phoneInput: {
    height: 52,
    minWidth: 0,
  },

  helperText: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },

  footer: {
    paddingTop: SPACING.xl,
  },

  // Shared AppButton styling.
  sendCodeButton: {
    minHeight: 52,
    borderRadius: BORDER_RADIUS.md,
  },

  termsText: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
});
