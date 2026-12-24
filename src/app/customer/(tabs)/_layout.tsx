
import { Redirect, Tabs } from 'expo-router';
import { styles } from '../../../styles/customer/customerTabs.styles';
import {
  ActivityIndicator,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../../../context/authContext';
import { COLORS } from '../../../constants/theme';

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

  // Redirect unauthenticated users to Welcome screen.
  if (!user) {
    return <Redirect href="/(auth)/welcome" />;
  }

  // Allow only Customer accounts to access Customer tabs.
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
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#151629',
        tabBarInactiveTintColor: '#5F667A',
        tabBarActiveBackgroundColor: 'transparent',

        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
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
            <View
              style={{
                width: 50,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? '#FFC619' : 'transparent',
              }}
            >
              <Ionicons
                name="home-outline"
                size={size}
                color={typeof color === 'string' ? color : '#5F667A'}
              />
            </View>
          ),
        }}
      />

      {/* Customer Activity */}
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Bookings',
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 50,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? '#FFC619' : 'transparent',
              }}
            >
              <Ionicons
                name="time-outline"
                size={size}
                color={typeof color === 'string' ? color : '#5F667A'}
              />
            </View>
          ),
        }}
      />

      {/* Customer Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 50,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? '#FFC619' : 'transparent',
              }}
            >
              <Ionicons
                name="person-outline"
                size={size}
                color={typeof color === 'string' ? color : '#5F667A'}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
