
import React, { useRef, useState } from 'react';

import {
  KeyboardAvoidingView,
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

import AppButton from '../../components/common/AppButton';
import { useAuth } from '../../context/authContext';
import { platformAlert } from '../../utils/platformAlert';
import { isMockOtpAllowed, OTP_UNAVAILABLE_MESSAGE } from '../../utils/otpSecurity';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function OtpScreen() {
  const { phoneNumber, role } = useLocalSearchParams<{
    phoneNumber: string;
    role: UserRole;
  }>();

  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);

  const inputRef =
    useRef<React.ElementRef<typeof TextInput>>(null);

  const { login, requestOtp, isLoading } = useAuth();
  const mockOtpEnabled = isMockOtpAllowed();

  // Accept numeric digits only and limit the OTP to 6 digits.
  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, '').slice(0, 6));
  };

  // Validate the OTP and authenticate the selected user role.
  const handleVerifyOtp = async () => {
    if (!mockOtpEnabled || isLoading || isResending) {
      return;
    }

    // Validate the six-digit OTP format.
    if (!/^\d{6}$/.test(otp)) {
      platformAlert.error(
        'Invalid OTP',
        'Please enter the 6-digit verification code.'
      );
      return;
    }

    // Verify that the navigation parameters are available.
    if (
      !phoneNumber ||
      (role !== 'CUSTOMER' && role !== 'HELPER')
    ) {
      platformAlert.show(
        'Session error',
        'Please return to login and try again.'
      );
      return;
    }

    try {
      // Authenticate using the existing authentication context.
      await login(phoneNumber, otp, role);

      // Navigate to the correct dashboard after verification.
      router.replace(
        role === 'CUSTOMER'
          ? '/customer/(tabs)'
          : '/helper/(tabs)'
      );
    } catch (error) {
      platformAlert.show(
        'Verification failed',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    }
  };

  // Request another OTP through the existing authentication context.
  const handleResendOtp = async () => {
    if (!mockOtpEnabled || !phoneNumber || isResending || isLoading) {
      return;
    }

    try {
      setIsResending(true);
      setOtp('');

      await requestOtp(phoneNumber);

      platformAlert.show(
        'Code requested',
        'A new verification code has been requested.'
      );

      inputRef.current?.focus();
    } catch {
      platformAlert.show(
        'Request failed',
        'Unable to resend the code. Please try again.'
      );
    } finally {
      setIsResending(false);
    }
  };

  const maskedPhone = phoneNumber
    ? `+91 ${phoneNumber.slice(0, 2)}XXXXXX${phoneNumber.slice(-2)}`
    : 'your mobile number';

  if (!mockOtpEnabled) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <Text style={styles.title}>Phone Verification Unavailable</Text>
          <Text style={[styles.subtitle, { marginBottom: SPACING.xl }]}>
            {OTP_UNAVAILABLE_MESSAGE}
          </Text>
          <AppButton
            title="Back to Login"
            onPress={() => router.replace('/(auth)/login')}
            variant="primary"
            size="medium"
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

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
            {/* Back Button */}
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Go back to login"
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={COLORS.text}
              />
            </Pressable>

            {/* Heading */}
            <Text style={styles.title}>
              Enter the code
            </Text>

            <Text style={styles.subtitle}>
              Sent to {maskedPhone}.
            </Text>

            {/* Six-digit OTP Input */}
            <Pressable
              style={styles.otpContainer}
              onPress={() => inputRef.current?.focus()}
              accessibilityRole="button"
              accessibilityLabel="Enter verification code"
            >
              {Array.from({ length: 6 }).map(
                (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.otpBox,
                      otp.length === index &&
                        styles.activeOtpBox,
                    ]}
                  >
                    <Text style={styles.otpDigit}>
                      {otp[index] || ''}
                    </Text>
                  </View>
                )
              )}

              <TextInput
                ref={inputRef}
                style={styles.hiddenInput}
                value={otp}
                onChangeText={handleOtpChange}
                keyboardType="number-pad"
                maxLength={6}
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                caretHidden
                accessibilityLabel="Six digit OTP input"
              />
            </Pressable>

            {/* Resend / Change Number */}
            <View style={styles.optionsRow}>
              <Pressable
                onPress={handleResendOtp}
                disabled={isResending || isLoading}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: isResending || isLoading,
                }}
                style={styles.optionButton}
              >
                <Text style={styles.resendText}>
                  {isResending
                    ? 'Requesting code...'
                    : 'Resend code'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                style={styles.optionButton}
              >
                <Text style={styles.changeNumberText}>
                  Change number
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Shared Verify Button */}
          <View style={styles.footer}>
            <AppButton
              title="Verify and continue"
              onPress={handleVerifyOtp}
              variant="primary"
              size="medium"
              loading={isLoading}
              disabled={isResending}
              fullWidth
              style={styles.verifyButton}
            />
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
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },

  backButton: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },

  title: {
    fontSize: 30,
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

  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    gap: 6,
  },

  otpBox: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeOtpBox: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },

  otpDigit: {
    // Monospace: the zero is slashed on iOS and most computers.
    fontFamily: Platform.select({ ios: 'Menlo', web: 'Menlo, Consolas, monospace', default: 'monospace' }),
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },

  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },

  optionButton: {
    minHeight: 44,
    justifyContent: 'center',
  },

  resendText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  changeNumberText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  footer: {
    paddingTop: SPACING.xl,
  },

  verifyButton: {
    minHeight: 52,
    borderRadius: BORDER_RADIUS.md,
  },
});
