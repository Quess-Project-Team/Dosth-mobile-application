
import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';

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

export default function HelperRegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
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

    platformAlert.show(
      'Helper Registration UI ready',
      'Your details passed frontend validation. Backend account creation is pending.'
    );
  };

  const handleLogin = () => {
    router.push({
      pathname: '/(auth)/login',
      params: { role: 'HELPER' },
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
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AnimatedAuthHeader
            title="Create your helper account"
            subtitle="Join Dosth to offer your services and receive job requests."
            showHelperBadge
          />

          <View style={styles.formPanel}>
            <View style={styles.form}>
              {/* Full Name */}
              <AppTextInput
                label="Full Name"
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                error={errors.fullName}
                style={styles.registerInput}
              />

              {/* Username */}
              <AppTextInput
                label="Username"
                placeholder="Choose a username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.username}
                style={styles.registerInput}
              />

              {/* Mobile Number */}
              <AppTextInput
                label="Mobile Number"
                placeholder="Enter your 10-digit mobile number"
                value={mobile}
                onChangeText={setMobile}
                keyboardType="phone-pad"
                maxLength={10}
                error={errors.mobile}
                style={styles.registerInput}
              />

              {/* Password */}
              <View style={styles.passwordField}>
                <AppTextInput
                  label="Password"
                  placeholder="Create a password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  error={errors.password}
                  helperText="Use at least 8 characters."
                  style={[
                    styles.registerInput,
                    styles.passwordInput,
                  ]}
                />

                <Pressable
                  style={styles.visibilityButton}
                  onPress={() =>
                    setShowPassword((v) => !v)
                  }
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
                    size={20}
                    color="#6D4DB3"
                  />
                </Pressable>
              </View>

              {/* Confirm Password */}
              <View style={styles.passwordField}>
                <AppTextInput
                  label="Confirm Password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  error={errors.confirmPassword}
                  style={[
                    styles.registerInput,
                    styles.passwordInput,
                  ]}
                />

                <Pressable
                  style={styles.visibilityButton}
                  onPress={() =>
                    setShowConfirmPassword((v) => !v)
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
                    color="#6D4DB3"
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
                >
                  <Text style={styles.loginLink}>
                    Login
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Terms and Privacy */}
            <Text style={styles.termsText}>
              By creating an account, you agree to Dosth's
              terms and privacy policy.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
