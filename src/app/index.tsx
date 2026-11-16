
import { Redirect } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '../context/authContext';
import { COLORS } from '../constants/theme';

export default function SplashScreen() {
  const { user, isLoading } = useAuth();

  // Display loading screen while authentication is checked.
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>DOSTH</Text>

        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.subtitle}>
          Loading your experience...
        </Text>
      </View>
    );
  }

  // Unauthenticated users start at the Welcome screen.
  if (!user) {
    return <Redirect href="/(auth)/welcome" />;
  }

  // Customer dashboard navigation.
  if (user.role === 'CUSTOMER') {
    return <Redirect href="/customer/(tabs)" />;
  }

  // Helper dashboard navigation.
  return <Redirect href="/helper/(tabs)" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    gap: 16,
  },

  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
