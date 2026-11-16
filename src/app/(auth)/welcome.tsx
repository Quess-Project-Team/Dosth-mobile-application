
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '../../components/common/AppButton';
import { platformAlert } from '../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function WelcomeScreen() {
  const [role, setRole] = useState<UserRole>('CUSTOMER');

  const handleLogin = () => {
    router.push({
      pathname: '/(auth)/login',
      params: { role },
    });
  };

  const handleCreateAccount = () => {
    // Registration screen will be added in a later task.
    platformAlert.show(
      'Registration',
      'The registration screen is not connected yet.'
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.brandName}>Dosth</Text>

        <Text style={styles.title}>
          Trusted help,{'\n'}by the hour.
        </Text>

        <Text style={styles.subtitle}>
          Verified helpers nearby. See the price before
          you book. Pay online.
        </Text>

        {/* Customer and Helper Role Selection */}
        <View style={styles.roleContainer}>
          <Pressable
            style={[
              styles.roleButton,
              role === 'CUSTOMER' && styles.selectedRole,
            ]}
            onPress={() => setRole('CUSTOMER')}
            accessibilityRole="radio"
            accessibilityLabel="I need help"
            accessibilityState={{
              checked: role === 'CUSTOMER',
            }}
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
            accessibilityLabel="I am a helper"
            accessibilityState={{
              checked: role === 'HELPER',
            }}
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

        {/* Navigation Buttons */}
        <View style={styles.actions}>
          <AppButton
            title="Login"
            onPress={handleLogin}
            variant="primary"
            size="medium"
            fullWidth
          />

          <Pressable
            style={styles.createAccountButton}
            onPress={handleCreateAccount}
            accessibilityRole="button"
          >
            <Text style={styles.createAccountText}>
              Create account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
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

  actions: {
    gap: SPACING.sm,
  },

  createAccountButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
  },

  createAccountText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },
});
