
import React, { useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../../context/authContext';

import {
  CUSTOMER_COLORS,
  CUSTOMER_RADIUS,
  CUSTOMER_SPACING,
} from '../../constants/customerTheme';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { requestOtp } = useAuth();

  const handlePhoneChange = (value: string) => {
    // Keep only digits and limit the input to 10 digits.
    setPhoneNumber(value.replace(/\D/g, '').slice(0, 10));
  };

  const handleRequestOtp = async () => {
    if (isSubmitting) return;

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
        params: { phoneNumber, role },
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
            {/* Branding */}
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

            {/* Role Selection */}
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

            {/* Phone Number */}
            <Text style={styles.inputLabel}>
              Mobile number
            </Text>

            <View style={styles.phoneInputRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>
                  +91
                </Text>
              </View>

              <TextInput
                style={styles.phoneInput}
                placeholder="10-digit number"
                placeholderTextColor={
                  CUSTOMER_COLORS.textSecondary
                }
                keyboardType="phone-pad"
                maxLength={10}
                value={phoneNumber}
                onChangeText={handlePhoneChange}
                autoComplete="tel"
                textContentType="telephoneNumber"
                accessibilityLabel="Mobile number"
              />
            </View>

            <Text style={styles.helperText}>
              We will send a 6-digit code by SMS.
            </Text>
          </View>

          {/* Bottom Action */}
          <View style={styles.footer}>
            <Pressable
              style={[
                styles.sendButton,
                isSubmitting && styles.disabledButton,
              ]}
              onPress={handleRequestOtp}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Send code"
            >
              {isSubmitting ? (
                <ActivityIndicator
                  color={CUSTOMER_COLORS.surface}
                />
              ) : (
                <Text style={styles.sendButtonText}>
                  Send code
                </Text>
              )}
            </Pressable>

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
    paddingTop: CUSTOMER_SPACING.lg,
    paddingBottom: CUSTOMER_SPACING.md,
  },

  brandName: {
    fontSize: 23,
    fontWeight: '800',
    color: CUSTOMER_COLORS.primary,
    marginBottom: 56,
  },

  title: {
    fontSize: 30,
    lineHeight: 36,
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

  roleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E9ECE8',
    borderRadius: CUSTOMER_RADIUS.md,
    padding: 4,
    marginBottom: CUSTOMER_SPACING.lg,
  },

  roleButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: CUSTOMER_RADIUS.sm,
    paddingHorizontal: CUSTOMER_SPACING.sm,
  },

  selectedRole: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
  },

  roleText: {
    fontSize: 14,
    fontWeight: '500',
    color: CUSTOMER_COLORS.textSecondary,
  },

  selectedRoleText: {
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: CUSTOMER_SPACING.sm,
  },

  phoneInputRow: {
    flexDirection: 'row',
    gap: CUSTOMER_SPACING.sm,
  },

  countryCode: {
    width: 72,
    height: 52,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: CUSTOMER_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countryCodeText: {
    fontSize: 15,
    fontWeight: '600',
    color: CUSTOMER_COLORS.textPrimary,
  },

  phoneInput: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: CUSTOMER_COLORS.surface,
    paddingHorizontal: CUSTOMER_SPACING.md,
    fontSize: 15,
    color: CUSTOMER_COLORS.textPrimary,
  },

  helperText: {
    fontSize: 13,
    color: CUSTOMER_COLORS.textSecondary,
    marginTop: CUSTOMER_SPACING.sm,
    lineHeight: 19,
  },

  footer: {
    paddingTop: CUSTOMER_SPACING.xl,
  },

  sendButton: {
    minHeight: 52,
    backgroundColor: CUSTOMER_COLORS.primary,
    borderRadius: CUSTOMER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.7,
  },

  sendButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: CUSTOMER_COLORS.surface,
  },

  termsText: {
    fontSize: 12,
    lineHeight: 18,
    color: CUSTOMER_COLORS.textSecondary,
    textAlign: 'center',
    marginTop: CUSTOMER_SPACING.md,
  },
});
