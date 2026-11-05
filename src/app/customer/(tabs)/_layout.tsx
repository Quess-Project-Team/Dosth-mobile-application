
import { Redirect, Tabs } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAuth } from '../../../context/authContext';
import { CUSTOMER_COLORS } from '../../../constants/customerTheme';

export default function CustomerTabLayout() {
  const { user, isLoading } = useAuth();

  // Show a loading indicator while checking authentication
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={CUSTOMER_COLORS.primary}
        />
      </View>
    );
  }

  // Redirect unauthenticated users to login
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Prevent other roles from accessing the Customer Panel
  if (user.role !== 'CUSTOMER') {
    return <Redirect href="/helper/(tabs)" />;
  }

  // Customer bottom navigation
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: CUSTOMER_COLORS.primary,
        tabBarInactiveTintColor:
          CUSTOMER_COLORS.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      {/* Home */}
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
                  : CUSTOMER_COLORS.primary
              }
            />
          ),
        }}
      />

      {/* Activity */}
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarLabel: 'Activity',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? 'time'
                  : 'time-outline'
              }
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : CUSTOMER_COLORS.primary
              }
            />
          ),
        }}
      />

      {/* Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? 'person'
                  : 'person-outline'
              }
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : CUSTOMER_COLORS.primary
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
    backgroundColor: CUSTOMER_COLORS.background,
  },

  tabBar: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderTopColor: CUSTOMER_COLORS.border,
    borderTopWidth: 1,
    height: 64,
    paddingTop: 6,
    paddingBottom: 8,
  },

  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
