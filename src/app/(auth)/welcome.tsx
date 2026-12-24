import { styles } from '../../styles/auth/welcome.styles';
import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CUSTOMER_AUTH_COLORS } from '../../constants/theme';

import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '../../components/common/AppButton';

type UserRole = 'CUSTOMER' | 'HELPER';

export default function WelcomeScreen() {
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const { height: windowHeight } = useWindowDimensions();
  const customerHeroHeight = Math.round(windowHeight * 0.5);

  const handleLogin = () => {
  router.replace({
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
        {role === 'CUSTOMER' ? (
          <View style={[styles.customerHero, { height: customerHeroHeight }]}>
            <Image
              source={require('../../../assets/welcome/welcome-helper.webp')}
              style={[
                styles.customerHeroImage,
                { height: Math.round(customerHeroHeight * 1.4) },
              ]}
              resizeMode="cover"
              accessibilityLabel="Customer receiving home assistance"
            />
            <View style={styles.customerHeroOverlay}>
              <Text style={styles.customerBrand}>MyDosth</Text>
              <Text style={styles.customerHeadline}>
                {'Trusted help,\nby the hour.'}
              </Text>
            </View>
          </View>
        ) : (
          <>
            <AnimatedAuthHeader
              title={'Work nearby,\non your hours.'}
              subtitle={
                'Find nearby jobs, work on your schedule, and get paid online.'
              }
            />
            <View style={styles.illustrationContainer}>
              <Image
                source={require('../../../assets/welcome/helper-illustration.png')}
                style={styles.illustration}
                resizeMode="contain"
                accessibilityLabel="Helper finding nearby work"
              />
            </View>
          </>
        )}
        <View
          style={[
            styles.formPanel,
            role === 'CUSTOMER' && styles.customerFormPanel,
          ]}
        >
          {role === 'CUSTOMER' ? (
            <>
              <Text style={styles.customerHeading}>Welcome to MyDosth</Text>
              <Text style={styles.customerSubtitle}>
                Book trusted help for your home, in minutes.
              </Text>
            </>
          ) : null}
          {/* Customer and Helper Role Selection */}
          <View
            style={[
              styles.roleContainer,
              role === 'CUSTOMER' && styles.customerRoleContainer,
            ]}
          >
            <Pressable
              style={[
                styles.roleButton,
                role === 'CUSTOMER' && styles.selectedRole,
                role === 'CUSTOMER' && styles.customerSelectedRole,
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
          {role === 'CUSTOMER' ? (
            <View style={styles.customerTrustList}>
              <View style={styles.customerTrustRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={CUSTOMER_AUTH_COLORS.progressGreen}
                />
                <Text style={styles.customerTrustItem}>
                  Verified helpers nearby
                </Text>
              </View>
              <View style={styles.customerTrustRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={CUSTOMER_AUTH_COLORS.progressGreen}
                />
                <Text style={styles.customerTrustItem}>
                  See the price before you book
                </Text>
              </View>
              <View style={styles.customerTrustRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={CUSTOMER_AUTH_COLORS.progressGreen}
                />
                <Text style={styles.customerTrustItem}>
                  Pay online
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.roleMessage}>
              Join MyDosth and start getting booked.
            </Text>
          )}
          {/* Navigation Buttons */}
          <View
            style={[
              styles.actions,
              role === 'CUSTOMER' && styles.customerActions,
            ]}
          >
            <AppButton
              title="Login"
              onPress={handleLogin}
              variant="primary"
              size="medium"
              fullWidth
              style={
                role === 'CUSTOMER'
                  ? styles.customerLoginButton
                  : styles.loginButton
              }
              textColor={
                role === 'CUSTOMER'
                  ? styles.customerLoginButtonText.color
                  : undefined
              }
            />

            <Pressable
              style={[
                styles.createAccountButton,
                role === 'CUSTOMER' && styles.customerCreateButton,
              ]}
              onPress={handleCreateAccount}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.createAccountText,
                  role === 'CUSTOMER' && styles.customerCreateButtonText,
                ]}
              >
                Create account
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}