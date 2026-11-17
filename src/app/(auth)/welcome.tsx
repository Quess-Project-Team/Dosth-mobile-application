import { styles } from '../../styles/auth/welcome.styles';
import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '../../components/common/AppButton';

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
    router.push(
      role === 'CUSTOMER'
        ? '/(auth)/customer-register'
        : '/(auth)/helper-register'
    );
  };



  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedAuthHeader
          title={'Trusted help,\nby the hour.'}
          subtitle="Verified helpers nearby. See the price before you book. Pay online."
        />

        <View style={styles.formPanel}>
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
              style={styles.loginButton}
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}