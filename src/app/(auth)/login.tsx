import BackButton from '../../components/common/BackButton';
import React, { useEffect, useState } from 'react';
import {
  AppState,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';

import AppButton from '../../components/common/AppButton';
import MyDosthBrand from '../../components/common/MyDosthBrand';
import AppTextInput from '../../components/common/AppTextInput';
import { useAuth } from '../../context/authContext';
import { platformAlert } from '../../utils/platformAlert';
import { parseApiError } from '../../utils/apiError';
import {
  formatCooldownClock,
  getRemainingCooldownSeconds,
} from '../../utils/rateLimitCountdown';
import { COLORS } from '../../constants/theme';
import { styles } from '../../styles/auth/login.styles';
import type { UserRole } from '../../types/auth';

export default function LoginScreen() {
  const { role: paramRole, username: paramUsername } = useLocalSearchParams<{
    role?: string;
    username?: string;
  }>();

  const [role, setRole] = useState<UserRole>(
    paramRole === 'HELPER' ? 'HELPER' : 'CUSTOMER'
  );

  const [username, setUsername] = useState(paramUsername || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rateLimitDeadlineMs, setRateLimitDeadlineMs] = useState<number | null>(null);
  const [remainingCooldownSeconds, setRemainingCooldownSeconds] = useState(0);
  const isRateLimitActive = remainingCooldownSeconds > 0;

  const [errors, setErrors] = useState({
    username: '',
    password: '',
  });

  const { user, isLoading, loginWithPassword } = useAuth();
  const isCustomer = role === 'CUSTOMER';
  useEffect(() => {
    if (isLoading || !user) return;

    if (user.role === 'CUSTOMER') {
      router.replace('/customer/(tabs)');
      return;
    }

    if (user.role === 'HELPER') {
      if (user.approvalStatus === 'APPROVED') {
        router.replace('/helper/(tabs)');
      } else if (user.approvalStatus === 'PENDING_APPROVAL') {
        router.replace('/helper/kyc');
      }
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (rateLimitDeadlineMs === null) {
      return;
    }

    const syncRemaining = () => {
      const remaining = getRemainingCooldownSeconds(rateLimitDeadlineMs);
      setRemainingCooldownSeconds(remaining);
      if (remaining <= 0) {
        setRateLimitDeadlineMs(null);
      }
    };

    const intervalId = setInterval(syncRemaining, 1000);
    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncRemaining();
      }
    });

    return () => {
      clearInterval(intervalId);
      appStateSubscription.remove();
    };
  }, [rateLimitDeadlineMs]);

  const handleRoleChange = (newRole: UserRole) => {
    if (isSubmitting) return;
    setRole(newRole);
    setErrors({ username: '', password: '' });
  };

  const handleLogin = async () => {
    if (
      isSubmitting ||
      isRateLimitActive ||
      getRemainingCooldownSeconds(rateLimitDeadlineMs) > 0
    ) {
      return;
    }

    const trimmedUsername = username.trim();
    const newErrors = {
      username: trimmedUsername ? '' : 'Enter your username',
      password: password ? '' : 'Enter your password',
    };

    setErrors(newErrors);

    if (newErrors.username || newErrors.password) {
      return;
    }

    setIsSubmitting(true);

    try {
      const loggedInUser = await loginWithPassword(trimmedUsername, password, role);

      // Route based on role and helper approval status
      if (loggedInUser.role === 'CUSTOMER') {
        router.replace('/customer/(tabs)');
      } else if (loggedInUser.role === 'HELPER') {
        switch (loggedInUser.approvalStatus) {
          case 'APPROVED':
            router.replace('/helper/(tabs)');
            break;
          case 'PENDING_APPROVAL':
            router.replace('/helper/kyc');
            break;
          case 'REJECTED':
            platformAlert.error(
              'Application Rejected',
              'Your helper application has been rejected. Please contact support for more information.'
            );
            break;
          case 'SUSPENDED':
            platformAlert.error(
              'Account Suspended',
              'Your helper account has been suspended. Please contact support.'
            );
            break;
          default:
            platformAlert.error(
              'Access Restricted',
              'Your helper account approval status could not be verified. Please contact support.'
            );
            break;
        }
      }
    } catch (error) {
      const parsed = parseApiError(error);

      // If credentials failed, set inline password error
      if (
        parsed.code === 'AUTHENTICATION_FAILED' ||
        parsed.code === 'INVALID_CREDENTIALS' ||
        parsed.status === 401
      ) {
        setErrors((prev) => ({
          ...prev,
          password: 'Invalid username or password',
        }));
      }

      let alertTitle = 'Login Failed';
      if (parsed.isRateLimited) {
        alertTitle = 'Too Many Attempts';
        if (parsed.retryAfterDeadlineMs) {
          setRateLimitDeadlineMs(parsed.retryAfterDeadlineMs);
          setRemainingCooldownSeconds(
            getRemainingCooldownSeconds(parsed.retryAfterDeadlineMs)
          );
        }
      } else if (parsed.isForbidden) {
        alertTitle = 'Access Denied';
      } else if (parsed.isNetworkError) {
        alertTitle = 'Connection Error';
      } else if (parsed.isServerError) {
        alertTitle = 'Server Error';
      }

      platformAlert.error(alertTitle, parsed.userMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAccount = () => {
    router.push(
      role === 'CUSTOMER'
        ? '/(auth)/customer-register'
        : '/(auth)/helper-register'
    );
  };

  const handleForgotPassword = () => {
    router.push({
      pathname: '/(auth)/forgot-password',
      params: { role },
    });
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <BackButton fallback="/(auth)/welcome" />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
            <View style={styles.customerHero}>
              <Image
                source={require('../../../assets/welcome/login-hero.webp')}
                style={styles.customerHeroImage}
                resizeMode="cover"
                accessibilityLabel={
                  isCustomer
                    ? 'Customer booking verified home help'
                    : 'Helper logging into MyDosth'
                }
              />
              <View style={styles.customerHeroOverlay}>
                <MyDosthBrand variant="light" style={{ marginLeft: 44 }} />
                <View>
                  <Text style={styles.customerHeadline}>
                    {isCustomer ? 'Welcome back.' : 'Welcome back, helper.'}
                  </Text>
                  <Text style={styles.customerSubheadline}>
                    {isCustomer
                      ? 'Get help quickly with MyDosth.'
                      : 'Receive nearby job requests with MyDosth.'}
                  </Text>
                </View>
              </View>
            </View>

          {/* Login form */}
          <View style={[styles.formPanel, styles.customerFormPanel]}>
            <View style={styles.formContent}>
              {/* Customer / Helper selector */}
              <View
                style={[
                  styles.roleContainer,
                  styles.customerRoleContainer,
                ]}
              >
                <Pressable
                  style={[
                    styles.roleButton,
                    isCustomer && styles.selectedRole,
                    isCustomer && styles.customerSelectedRole,
                  ]}
                  onPress={() => handleRoleChange('CUSTOMER')}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isCustomer }}
                  disabled={isSubmitting}
                >
                  <Text
                    style={[
                      styles.roleText,
                      isCustomer && styles.selectedRoleText,
                      isCustomer && styles.customerSelectedRoleText,
                    ]}
                  >
                    I need help
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.roleButton,
                    !isCustomer && styles.selectedRole,
                    !isCustomer && styles.customerSelectedRole,
                  ]}
                  onPress={() => handleRoleChange('HELPER')}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: !isCustomer }}
                  disabled={isSubmitting}
                >
                  <Text
                    style={[
                      styles.roleText,
                      !isCustomer && styles.selectedRoleText,
                      !isCustomer && styles.customerSelectedRoleText,
                    ]}
                  >
                    I am a helper
                  </Text>
                </Pressable>
              </View>

              {/* Username */}
              <View style={styles.field}>
                <AppTextInput
                  label="Username"
                  placeholder="Enter username"
                  style={[
                    styles.loginInput,
                    styles.customerInput,
                  ]}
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
                  autoComplete="username"
                  error={errors.username}
                  returnKeyType="next"
                  editable={!isSubmitting}
                />
              </View>

              {/* Password */}
              <View style={styles.field}>
                <Text style={styles.inputLabel}>
                  Password
                </Text>

                <View style={styles.passwordContainer}>
                  <AppTextInput
                    placeholder="Enter password"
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
                    autoCorrect={false}
                    autoComplete="current-password"
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                    style={[
                      styles.loginInput,
                      styles.passwordInput,
                      styles.customerInput,
                    ]}
                    accessibilityLabel="Password"
                    editable={!isSubmitting}
                  />

                  <Pressable
                    onPress={() =>
                      setShowPassword((previous) => !previous)
                    }
                    style={styles.eyeButton}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    <Ionicons
                      name={
                        showPassword
                          ? 'eye-off-outline'
                          : 'eye-outline'
                      }
                      size={22}
                      color={COLORS.textSecondary}
                    />
                  </Pressable>
                </View>

                {errors.password ? (
                  <Text style={styles.errorText}>
                    {errors.password}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Buttons in reference design order */}
            <View style={styles.footer}>
              <AppButton
                title={
                  isRateLimitActive
                    ? `Try again in ${formatCooldownClock(remainingCooldownSeconds)}`
                    : 'Login'
                }
                onPress={handleLogin}
                variant="primary"
                size="medium"
                fullWidth
                loading={isSubmitting}
                disabled={isSubmitting || isRateLimitActive}
                style={
                  isRateLimitActive
                    ? {
                        ...styles.customerLoginButton,
                        backgroundColor: '#E2E4EC',
                        borderColor: '#E2E4EC',
                      }
                    : styles.customerLoginButton
                }
                textColor={
                  isRateLimitActive
                    ? '#5F667A'
                    : styles.customerLoginButtonText.color
                }
              />

              <Pressable
                onPress={handleCreateAccount}
                style={[
                  styles.createAccountButton,
                  styles.customerCreateButton,
                ]}
                accessibilityRole="button"
                disabled={isSubmitting}
              >
                <Text
                  style={[
                    styles.createAccountText,
                    styles.customerCreateButtonText,
                  ]}
                >
                  {isCustomer
                    ? 'Create account'
                    : 'Create helper account'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleForgotPassword}
                style={styles.forgotPassword}
                accessibilityRole="link"
                disabled={isSubmitting}
              >
                <Text
                  style={[
                    styles.linkText,
                    styles.customerForgotPasswordText,
                  ]}
                >
                  Forgot password?
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
