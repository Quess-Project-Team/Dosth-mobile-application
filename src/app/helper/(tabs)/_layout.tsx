import {
  Redirect,
  Slot,
  usePathname,
  useRouter,
} from 'expo-router';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAuth } from '../../../context/authContext';

import AppBottomNavigation from '../../../components/common/AppBottomNavigation';

import {
  COLORS,
  COMPONENT_SIZES,
} from '../../../constants/theme';

export default function HelperTabLayout() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Display loading indicator while checking authentication.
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

  // Allow only Helper accounts to access Helper tabs.
  if (user.role !== 'HELPER') {
    return <Redirect href="/customer/(tabs)" />;
  }

  // Allow only APPROVED helpers to access tabs; PENDING helpers must complete KYC.
  if (user.approvalStatus === 'PENDING_APPROVAL') {
    return <Redirect href="/helper/kyc" />;
  }

  if (user.approvalStatus !== 'APPROVED') {
    return <Redirect href="/(auth)/login" />;
  }

  // Define Helper navigation items.
  const navigationItems = [
    {
      key: 'index',
      label: 'Home',
      icon: (
        <Ionicons
          name="home-outline"
          size={22}
          color={
            pathname.endsWith('/helper/(tabs)')
              ? COLORS.primary
              : COLORS.textSecondary
          }
        />
      ),
    },
    {
      key: 'earnings',
      label: 'Earnings',
      icon: (
        <Ionicons
          name="bar-chart-outline"
          size={22}
          color={COLORS.textSecondary}
        />
      ),
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: (
        <Ionicons
          name="person-outline"
          size={22}
          color={COLORS.textSecondary}
        />
      ),
    },
  ];

  const activeKey = pathname.split('/').pop() || 'index';

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Slot />
      </View>

      <AppBottomNavigation
        items={navigationItems}
        activeKey={activeKey}
        onTabPress={(key) => {
          if (key === 'index') {
            router.replace('/helper/(tabs)');
          } else {
            router.replace(`/helper/(tabs)/${key}` as any);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flex: 1,
  },
});