
import { Redirect, Tabs } from 'expo-router';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAuth } from '../../../context/authContext';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  COMPONENT_SIZES,
} from '../../../constants/theme';

export default function CustomerTabLayout() {
  const { user, isLoading } = useAuth();

  // Display a loading indicator while checking authentication.
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </View>
    );
  }

  // Redirect unauthenticated users to Login.
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Allow only Customer accounts to access Customer tabs.
  if (user.role !== 'CUSTOMER') {
    return <Redirect href="/helper/(tabs)" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // Shared theme colors
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,

        // Bottom navigation styling
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      {/* Customer Home */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : COLORS.primary
              }
            />
          ),
        }}
      />

      {/* Customer Activity */}
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarLabel: 'Activity',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'time' : 'time-outline'}
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : COLORS.primary
              }
            />
          ),
        }}
      />

      {/* Customer Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : COLORS.primary
              }
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: COMPONENT_SIZES.bottomNavigationHeight,
    paddingTop: 6,
    paddingBottom: 8,
  },

  tabLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
