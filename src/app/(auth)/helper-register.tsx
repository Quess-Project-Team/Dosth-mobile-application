import BackButton from '../../components/common/BackButton';
import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import MyDosthBrand from '../../components/common/MyDosthBrand';

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from '../../styles/auth/helperRegister.styles';
import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';
import { platformAlert } from '../../utils/platformAlert';
import { authService } from '../../services/authService';
import { parseApiError } from '../../utils/apiError';

type FormErrors = {
  fullName: string;
  username: string;
  mobile: string;
  password: string;
  confirmPassword: string;
};

const emptyErrors: FormErrors = {
  fullName: '',
  username: '',
  mobile: '',
  password: '',
  confirmPassword: '',
};

// Validation patterns matching backend AuthInputNormalizer and HelperRegisterRequest
const USERNAME_REGEX = /^[A-Za-z][A-Za-z0-9_.]{3,29}$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z .-]{0,149}$/;
const INDIAN_10_DIGIT_PHONE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])\S{8,72}$/;

export default function HelperRegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<FormErrors>(emptyErrors);

  // Navigate to the shared legal screen for Helper documents
  const handleTermsPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'helper',
        type: 'terms',
      },
    });
  };

  const handlePrivacyPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'helper',
        type: 'privacy',
      },
    });
  };

  const validateForm = (): { isValid: boolean; newErrors: FormErrors } => {
    const trimmedFullName = fullName.trim();
    const trimmedUsername = username.trim();
    const trimmedMobile = mobile.trim();
    const normalizedUsername = trimmedUsername.toLowerCase();

    const newErrors: FormErrors = {
      fullName: '',
      username: '',
      mobile: '',
      password: '',
      confirmPassword: '',
    };

    // Full Name validation
    if (!trimmedFullName) {
      newErrors.fullName = 'Enter your full name';
    } else if (trimmedFullName.length > 150) {
      newErrors.fullName = 'Full name cannot exceed 150 characters';
    } else if (!NAME_REGEX.test(trimmedFullName)) {
      newErrors.fullName =
        'Full name can only contain letters, spaces, hyphens, and periods';
    }

    // Username validation
    if (!trimmedUsername) {
      newErrors.username = 'Enter your username';
    } else if (trimmedUsername.length < 4 || trimmedUsername.length > 30) {
      newErrors.username = 'Username must be between 4 and 30 characters';
    } else if (!/^[A-Za-z]/.test(trimmedUsername)) {
      newErrors.username = 'Username must start with a letter';
    } else if (!USERNAME_REGEX.test(trimmedUsername)) {
      newErrors.username =
        'Username can only contain letters, numbers, underscores, and periods';
    }

    // Mobile Number validation
    if (!trimmedMobile) {
      newErrors.mobile = 'Enter your 10-digit mobile number';
    } else if (!INDIAN_10_DIGIT_PHONE_REGEX.test(trimmedMobile)) {
      newErrors.mobile =
        'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9';
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Create a password';
    } else if (password.length < 8 || password.length > 72) {
      newErrors.password = 'Password must be between 8 and 72 characters';
    } else if (/\s/.test(password)) {
      newErrors.password = 'Password cannot contain spaces';
    } else if (!PASSWORD_REGEX.test(password)) {
      newErrors.password =
        'Password must include uppercase, lowercase, number, and special character';
    } else if (
      normalizedUsername.length >= 3 &&
      password.toLowerCase().includes(normalizedUsername)
    ) {
      newErrors.password = 'Password must not contain your username';
    }

    // Confirm Password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    return {
      isValid: !Object.values(newErrors).some(Boolean),
      newErrors,
    };
  };

  const handleRegister = async () => {
    if (isSubmitting) return;

    const { isValid, newErrors } = validateForm();
    setErrors(newErrors);

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);

    const trimmedFullName = fullName.trim();
    const trimmedUsername = username.trim();
    const trimmedMobile = mobile.trim();
    const normalizedUsername = trimmedUsername.toLowerCase();

    try {
      await authService.registerHelper({
        username: normalizedUsername,
        name: trimmedFullName,
        phone: trimmedMobile,
        password,
      });

      platformAlert.success(
        'Account Created Successfully',
        'Your helper account has been created. Please log in with your credentials.'
      );

      // Navigate to login screen passing registered role and username
      router.push({
        pathname: '/(auth)/login',
        params: {
          role: 'HELPER',
          username: normalizedUsername,
        },
      });
    } catch (error) {
      const parsed = parseApiError(error);
      const backendErrors: FormErrors = { ...emptyErrors };

      // Map backend field errors to corresponding frontend form fields
      if (parsed.fieldErrors.name || parsed.fieldErrors.fullName) {
        backendErrors.fullName =
          parsed.fieldErrors.name || parsed.fieldErrors.fullName;
      }

      if (parsed.fieldErrors.phone || parsed.fieldErrors.mobile) {
        backendErrors.mobile =
          parsed.fieldErrors.phone || parsed.fieldErrors.mobile;
      }

      if (parsed.fieldErrors.username) {
        backendErrors.username = parsed.fieldErrors.username;
      }

      if (parsed.fieldErrors.password) {
        backendErrors.password = parsed.fieldErrors.password;
      }

      // Map specific backend business conflict codes
      if (parsed.code === 'USERNAME_TAKEN') {
        backendErrors.username =
          'This username is already taken. Please choose another.';
      }

      if (parsed.code === 'PHONE_ALREADY_REGISTERED') {
        backendErrors.mobile =
          'This phone number is already registered. Please log in instead.';
      }

      setErrors(backendErrors);

      // Display alert for general, unmapped, network, or server errors
      const hasMappedFieldError = Boolean(
        backendErrors.fullName ||
          backendErrors.username ||
          backendErrors.mobile ||
          backendErrors.password
      );

      if (
        !hasMappedFieldError ||
        parsed.isRateLimited ||
        parsed.isServerError ||
        parsed.isNetworkError
      ) {
        platformAlert.error(
          parsed.isRateLimited ? 'Too Many Attempts' : 'Registration Failed',
          parsed.userMessage
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = () => {
    router.push({
      pathname: '/(auth)/login',
      params: { role: 'HELPER' },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <BackButton fallback="/(auth)/welcome" />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formPanel}>
            <View style={styles.headerBlock}>
              <View style={styles.brandRow}>
                <MyDosthBrand variant="dark" style={{ marginLeft: 44 }} />
                <View style={styles.helperBadge}>
                  <Text style={styles.helperBadgeText}>HELPER</Text>
                </View>
              </View>
              <Text style={styles.title}>Create your helper account</Text>
              <Text style={styles.subtitle}>
                Join MyDosth to offer your services and receive job requests.
              </Text>
            </View>
            <View style={styles.form}>
              {/* Full Name */}
              <AppTextInput
                label="Full Name"
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  setErrors((previous) => ({
                    ...previous,
                    fullName: '',
                  }));
                }}
                autoCapitalize="words"
                editable={!isSubmitting}
                error={errors.fullName}
                style={styles.registerInput}
              />

              {/* Username */}
              <AppTextInput
                label="Username"
                placeholder="Choose a username"
                value={username}
                onChangeText={(value) => {
                  setUsername(value);
                  setErrors((previous) => ({
                    ...previous,
                    username: '',
                  }));
                }}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
                error={errors.username}
                style={styles.registerInput}
              />

              {/* Mobile Number */}
              <AppTextInput
                label="Mobile Number"
                placeholder="Enter your 10-digit mobile number"
                value={mobile}
                onChangeText={(value) => {
                  setMobile(value);
                  setErrors((previous) => ({
                    ...previous,
                    mobile: '',
                  }));
                }}
                keyboardType="phone-pad"
                maxLength={10}
                editable={!isSubmitting}
                error={errors.mobile}
                style={styles.registerInput}
              />

              {/* Password */}
              <View style={styles.passwordField}>
                <AppTextInput
                  label="Password"
                  placeholder="Create a password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setErrors((previous) => ({
                      ...previous,
                      password: '',
                    }));
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!isSubmitting}
                  error={errors.password}
                  helperText="8-72 characters, uppercase, lowercase, digit & symbol."
                  style={[
                    styles.registerInput,
                    styles.passwordInput,
                  ]}
                />

                <Pressable
                  style={styles.visibilityButton}
                  onPress={() => setShowPassword((value) => !value)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#5F667A"
                  />
                </Pressable>
              </View>

              {/* Confirm Password */}
              <View style={styles.passwordField}>
                <AppTextInput
                  label="Confirm Password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    setErrors((previous) => ({
                      ...previous,
                      confirmPassword: '',
                    }));
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={!isSubmitting}
                  error={errors.confirmPassword}
                  style={[
                    styles.registerInput,
                    styles.passwordInput,
                  ]}
                />

                <Pressable
                  style={styles.visibilityButton}
                  onPress={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  <Ionicons
                    name={
                      showConfirmPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={20}
                    color="#5F667A"
                  />
                </Pressable>
              </View>

              {/* Create Account */}
              <AppButton
                title="Create Account"
                onPress={handleRegister}
                variant="primary"
                size="medium"
                fullWidth
                loading={isSubmitting}
                disabled={isSubmitting}
                style={styles.registerButton}
              />

              {/* Login Link */}
              <View style={styles.loginRow}>
                <Text style={styles.loginText}>
                  Already have an account?{' '}
                </Text>

                <Pressable
                  onPress={handleLogin}
                  accessibilityRole="button"
                  disabled={isSubmitting}
                >
                  <Text style={styles.loginLink}>Login</Text>
                </Pressable>
              </View>
            </View>

            {/* Terms and Privacy */}
            <Text style={styles.termsText}>
              By creating an account, you agree to MyDosth&apos;s{' '}
              <Text
                style={styles.termsLink}
                onPress={handleTermsPress}
                accessibilityRole="link"
              >
                Terms and Conditions
              </Text>
              {' and '}
              <Text
                style={styles.termsLink}
                onPress={handlePrivacyPress}
                accessibilityRole="link"
              >
                Privacy Policy
              </Text>
              .
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}