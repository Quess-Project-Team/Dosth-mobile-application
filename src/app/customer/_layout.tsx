
import React from 'react';

import { Redirect, Stack } from 'expo-router';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import { useAuth } from '../../context/authContext';

import { COLORS } from '../../constants/theme';

export default function CustomerLayout() {
  const { user, isLoading } = useAuth();

  // Wait until authentication state is restored.
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </View>
    );
  }

  // Redirect unauthenticated users to the Welcome screen.
  if (!user) {
    return <Redirect href="/(auth)/welcome" />;
  }

  // Redirect non-Customer accounts to their appropriate route.
  if (user.role !== 'CUSTOMER') {
    if (user.approvalStatus === 'APPROVED') {
      return <Redirect href="/helper/(tabs)" />;
    }
    if (user.approvalStatus === 'PENDING_APPROVAL') {
      return <Redirect href="/helper/kyc" />;
    }
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      {/* Existing Customer Bottom Tabs */}
      <Stack.Screen name="(tabs)" />

      {/* Individual Service Details */}
      <Stack.Screen name="service-details" />

      {/* Page 4 - Booking Details */}
      <Stack.Screen name="booking" />

      {/* Page 5 - Finding a Helper */}
      <Stack.Screen name="finding-helper" />

      {/* Page 6 - No Helper Available */}
      <Stack.Screen name="no-helper" />

      {/* Page 7 - Helper on the Way */}
      <Stack.Screen name="helper-on-way" />

      {/* Page 8 - Job in Progress */}
      <Stack.Screen name="active-job" />

      {/* Page 9 - billing */}
      <Stack.Screen
        name="bill"
        options={{ headerShown: false }}
      />
      {/* Page 10 - rating */}
      <Stack.Screen
        name="rating"
        options={{ headerShown: false }}
      />
      {/* Page 12 - cleaning-helpers */}
      <Stack.Screen
        name="cleaning-helpers"
        options={{ headerShown: false }}
      />

      {/* Page 13 - Previous Helpers */}
      <Stack.Screen
        name="previous-helpers"
        options={{ headerShown: false }}
      />


      {/* Page 14 — Helper Profile */}
      <Stack.Screen
        name="helper-profile"
        options={{ headerShown: false }}
      />

      {/* Page 15 — Helper Reviews */}
      <Stack.Screen
        name="helper-reviews"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});
