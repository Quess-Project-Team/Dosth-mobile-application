import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';
import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';
import { useAuth } from '../../context/authContext';
import { platformAlert } from '../../utils/platformAlert';
import { parseApiError } from '../../utils/apiError';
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

  const handleRoleChange = (newRole: UserRole) => {
    if (isSubmitting) return;
    setRole(newRole);
    setErrors({ username: '', password: '' });
  };

  const handleLogin = async () => {
    if (isSubmitting) return;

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
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Purple animated header */}
          <AnimatedAuthHeader
            title={
              isCustomer
                ? 'Welcome back,\nget help quickly.'
                : 'Welcome back,\nhelper.'
            }
            subtitle={
              isCustomer
                ? 'Login to your MyDosth account to book verified help.'
                : 'Login to your helper account to receive job requests.'
            }
            showHelperBadge={!isCustomer}
            showCustomerBadge={isCustomer}
          />
          <View style={styles.headerExtension} />
          <View style={styles.formPanel} pointerEvents="none" />

          {/* Login form */}
          <View style={styles.formPanel}>
            <View style={styles.formContent}>
              {/* Customer / Helper selector */}
              <View style={styles.roleContainer}>
                <Pressable
                  style={[
                    styles.roleButton,
                    isCustomer && styles.selectedRole,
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
                    ]}
                  >
                    I need help
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.roleButton,
                    !isCustomer && styles.selectedRole,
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
                  style={styles.loginInput}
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
                title="Login"
                onPress={handleLogin}
                variant="primary"
                size="medium"
                fullWidth
                loading={isSubmitting}
                disabled={isSubmitting}
                style={styles.loginButton}
              />

              <Pressable
                onPress={handleCreateAccount}
                style={styles.createAccountButton}
                accessibilityRole="button"
                disabled={isSubmitting}
              >
                <Text style={styles.createAccountText}>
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
                <Text style={styles.linkText}>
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
