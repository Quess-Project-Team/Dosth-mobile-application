
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

import { useAuth } from '../../context/authContext';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../constants/customerTheme';

export default function OtpScreen() {
  const { phoneNumber, role } = useLocalSearchParams<{
    phoneNumber: string;
    role: 'CUSTOMER' | 'HELPER';
  }>();

  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);

  const inputRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const { login, requestOtp, isLoading } = useAuth();

  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, '').slice(0, 6));
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      Alert.alert(
        'Invalid OTP',
        'Please enter the 6-digit verification code.'
      );
      return;
    }

    if (
      !phoneNumber ||
      (role !== 'CUSTOMER' && role !== 'HELPER')
    ) {
      Alert.alert(
        'Session error',
        'Please return to login and try again.'
      );
      return;
    }

    try {
      await login(phoneNumber, otp, role);

      router.replace(
        role === 'CUSTOMER'
          ? '/customer/(tabs)'
          : '/helper/(tabs)'
      );
    } catch (error) {
      Alert.alert(
        'Verification failed',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    }
  };

  const handleResendOtp = async () => {
    if (!phoneNumber || isResending) return;

    try {
      setIsResending(true);
      setOtp('');

      await requestOtp(phoneNumber);

      Alert.alert(
        'Code requested',
        'A new verification code has been requested.'
      );

      inputRef.current?.focus();
    } catch {
      Alert.alert(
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

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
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
                color={CUSTOMER_COLORS.textPrimary}
              />
            </Pressable>

            {/* Heading */}
            <Text style={styles.title}>
              Enter the code
            </Text>

            <Text style={styles.subtitle}>
              Sent to {maskedPhone}.
            </Text>

            {/* Six OTP Boxes */}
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

            {/* Resend and Change Number */}
            <View style={styles.optionsRow}>
              <Pressable
                onPress={handleResendOtp}
                disabled={isResending || isLoading}
                accessibilityRole="button"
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

          {/* Verify Button */}
          <View style={styles.footer}>
            <Pressable
              style={[
                styles.verifyButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleVerifyOtp}
              disabled={isLoading || isResending}
              accessibilityRole="button"
              accessibilityLabel="Verify and continue"
            >
              {isLoading ? (
                <ActivityIndicator
                  color={CUSTOMER_COLORS.surface}
                />
              ) : (
                <Text style={styles.verifyButtonText}>
                  Verify and continue
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CUSTOMER_COLORS.background,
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
    paddingHorizontal: CUSTOMER_SPACING.lg,
    paddingTop: CUSTOMER_SPACING.md,
    paddingBottom: CUSTOMER_SPACING.md,
  },

  backButton: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: CUSTOMER_SPACING.lg,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: CUSTOMER_SPACING.sm,
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: CUSTOMER_COLORS.textSecondary,
    marginBottom: CUSTOMER_SPACING.lg,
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
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: CUSTOMER_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeOtpBox: {
    borderColor: CUSTOMER_COLORS.primary,
    borderWidth: 2,
  },

  otpDigit: {
    fontSize: 22,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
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
    marginTop: CUSTOMER_SPACING.md,
    gap: CUSTOMER_SPACING.sm,
  },

  optionButton: {
    minHeight: 44,
    justifyContent: 'center',
  },

  resendText: {
    fontSize: 13,
    color: CUSTOMER_COLORS.textSecondary,
  },

  changeNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: CUSTOMER_COLORS.primary,
  },

  footer: {
    paddingTop: CUSTOMER_SPACING.xl,
  },

  verifyButton: {
    minHeight: 52,
    backgroundColor: CUSTOMER_COLORS.primary,
    borderRadius: CUSTOMER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.7,
  },

  verifyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: CUSTOMER_COLORS.surface,
  },
});
