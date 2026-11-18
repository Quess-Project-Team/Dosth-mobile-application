import { styles } from '../../styles/auth/welcome.styles';
import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';
import React, { useState } from 'react';
import {
  Image,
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
          title={
            role === 'CUSTOMER'
              ? 'Trusted help,\nby the hour.'
              : 'Work nearby,\non your hours.'
          }
          subtitle={
            role === 'CUSTOMER'
              ? 'Verified helpers nearby. See the price before you book. Pay online.'
              : 'Find nearby jobs, work on your schedule, and get paid online.'
          }
        />
        <View style={styles.illustrationContainer}>
          <Image
            source={
              role === 'CUSTOMER'
                ? require('../../../assets/welcome/customer-illustration.png')
                : require('../../../assets/welcome/helper-illustration.png')
            }
            style={styles.illustration}
            resizeMode="contain"
            accessibilityLabel={
              role === 'CUSTOMER'
                ? 'Customer receiving home assistance'
                : 'Helper finding nearby work'
            }
          />
        </View>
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
          <Text style={styles.roleMessage}>
            {role === 'CUSTOMER'
              ? 'Book trusted help for your home, in minutes.'
              : 'Join Dosth and start getting booked.'}
          </Text>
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