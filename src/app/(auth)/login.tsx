
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';
import { useAuth } from '../../context/authContext';
import { platformAlert } from '../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function LoginScreen() {
  const { role: selectedRole } = useLocalSearchParams<{
    role?: string;
  }>();
  const [role, setRole] = useState<UserRole>(
    selectedRole === 'HELPER' ? 'HELPER' : 'CUSTOMER'
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    username: '',
    password: '',
  });

  const { loginWithPassword } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isCustomer = role === 'CUSTOMER';


  const handleLogin = async () => {
    if (isSubmitting) return;

    const newErrors = {
      username: username.trim() ? '' : 'Enter your username',
      password: password ? '' : 'Enter your password',
    };

    setErrors(newErrors);

    if (newErrors.username || newErrors.password) {
      return;
    }

    setIsSubmitting(true);

    try {
      await loginWithPassword(username, password, role);

      // Authentication context now contains the logged-in user.
      // Navigate to the root route, which handles role-based redirects.
      router.replace('/');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Login failed. Please try again.';

      platformAlert.show('Login failed', message);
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
    // We will connect the password recovery screen next.
    platformAlert.show(
      'Forgot Password',
      'Password recovery navigation will be connected in the next step.',
    );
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
            {/* Dosth branding */}
            <Text style={styles.brandName}>Dosth</Text>

            {/* Dynamic heading */}
            <Text style={styles.title}>
              {isCustomer
                ? 'Welcome back,\nget help quickly.'
                : 'Welcome back,\nhelper.'}
            </Text>

            <Text style={styles.subtitle}>
              {isCustomer
                ? 'Login to your Dosth account to book verified help.'
                : 'Login to your helper account to receive job requests.'}
            </Text>

            {/* Customer / Helper role selector */}
            <View style={styles.roleContainer}>
              <Pressable
                style={[
                  styles.roleButton,
                  isCustomer && styles.selectedRole,
                ]}
                onPress={() => setRole('CUSTOMER')}
                accessibilityRole="radio"
                accessibilityState={{ checked: isCustomer }}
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
                onPress={() => setRole('HELPER')}
                accessibilityRole="radio"
                accessibilityState={{ checked: !isCustomer }}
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
              />
            </View>

            {/* Password */}
            <View style={styles.field}>
              <Text style={styles.inputLabel}>Password</Text>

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
                  style={styles.passwordInput}
                  accessibilityLabel="Password"
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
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

            {/* Password recovery */}
            <Pressable
              onPress={handleForgotPassword}
              style={styles.forgotPassword}
              accessibilityRole="link"
            >
              <Text style={styles.linkText}>
                Forgot password?
              </Text>
            </Pressable>
          </View>

          {/* Bottom actions */}
          <View style={styles.footer}>
            <AppButton
              title="Login"
              onPress={handleLogin}
              variant="primary"
              size="medium"
              fullWidth
            />

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>
                Don't have an account?{' '}
              </Text>

              <Pressable
                onPress={handleCreateAccount}
                accessibilityRole="link"
              >
                <Text style={styles.linkText}>
                  Create account
                </Text>
              </Pressable>
            </View>

            <Text style={styles.termsText}>
              By continuing, you agree to our Terms and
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
    marginBottom: SPACING.xxxl,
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
    marginBottom: SPACING.xl,
  },

  roleButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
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

  field: {
    marginBottom: SPACING.lg,
  },

  inputLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },

  passwordInput: {
    paddingRight: 56,
  },

  eyeButton: {
    position: 'absolute',
    right: SPACING.sm,
    top: 0,
    height: 48,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
  },

  forgotPassword: {
    alignSelf: 'flex-end',
    paddingVertical: SPACING.sm,
  },

  linkText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  footer: {
    paddingTop: SPACING.xl,
  },

  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    flexWrap: 'wrap',
  },

  signupText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  termsText: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
