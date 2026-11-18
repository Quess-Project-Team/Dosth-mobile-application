
import React, { useState } from 'react';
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
import { styles } from '../../styles/auth/customerRegister.styles';
import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';
import { platformAlert } from '../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type FormErrors = {
  fullName: string;
  username: string;
  mobile: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const emptyErrors: FormErrors = {
  fullName: '',
  username: '',
  mobile: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function CustomerRegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [errors, setErrors] = useState<FormErrors>(emptyErrors);

  const handleRegister = () => {
    const newErrors: FormErrors = {
      fullName: fullName.trim() ? '' : 'Enter your full name',
      username: username.trim() ? '' : 'Enter your username',
      mobile: /^\d{10}$/.test(mobile.trim())
        ? ''
        : 'Enter a valid 10-digit mobile number',
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? ''
        : 'Enter a valid email address',
      password:
        password.length >= 8
          ? ''
          : 'Password must contain at least 8 characters',
      confirmPassword:
        confirmPassword && confirmPassword === password
          ? ''
          : 'Passwords do not match',
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      return;
    }

    // Backend registration will be integrated later.
    platformAlert.show(
      'Registration UI ready',
      'Your details passed frontend validation. Account creation will be connected to the backend API.',
    );
  };

  const handleLogin = () => {
    router.push({
      pathname: '/(auth)/login',
      params: { role: 'CUSTOMER' },
    });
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
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.brandName}>Dosth</Text>

          <Text style={styles.title}>
            Create your customer account
          </Text>

          <Text style={styles.subtitle}>
            Join Dosth to find trusted help nearby.
          </Text>

          <View style={styles.form}>
            <AppTextInput
              label="Full Name"
              placeholder="Enter your full name"
              style={styles.registerInput}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              error={errors.fullName}
            />

            <AppTextInput
              label="Username"
              placeholder="Choose a username"
              style={styles.registerInput}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.username}
            />

            <AppTextInput
              label="Mobile Number"
              placeholder="Enter your 10-digit mobile number"
              style={styles.registerInput}
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.mobile}
            />

            <AppTextInput
              label="Email Address"
              placeholder="Enter your email address"
              style={styles.registerInput}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
            />

            <View style={styles.passwordField}>
              <AppTextInput
                label="Password"
                placeholder="Create a password"
                style={styles.registerInput}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                error={errors.password}
                helperText="Use at least 8 characters."
              />

              <Pressable
                style={styles.visibilityButton}
                onPress={() => setShowPassword(!showPassword)}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                <Text style={styles.visibilityText}>
                  {showPassword ? 'Hide password' : 'Show password'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.passwordField}>
              <AppTextInput
                label="Confirm Password"
                placeholder="Re-enter your password"
                style={styles.registerInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                error={errors.confirmPassword}
              />

              <Pressable
                style={styles.visibilityButton}
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
              >
                <Text style={styles.visibilityText}>
                  {showConfirmPassword
                    ? 'Hide password'
                    : 'Show password'}
                </Text>
              </Pressable>
            </View>

            <AppButton
              title="Create Account"
              onPress={handleRegister}
              variant="primary"
              size="medium"
              fullWidth
              style={styles.registerButton}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>
                Already have an account?{' '}
              </Text>

              <Pressable
                onPress={handleLogin}
                accessibilityRole="button"
              >
                <Text style={styles.loginLink}>Login</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.termsText}>
            By creating an account, you agree to Dosth's
            terms and privacy policy.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}