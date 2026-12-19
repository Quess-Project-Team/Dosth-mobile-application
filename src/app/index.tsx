
import { Redirect } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '../context/authContext';
import { COLORS } from '../constants/theme';

export default function SplashScreen() {
  const { user, isLoading, isNetworkOffline, restoreSession } = useAuth();

  // Display loading screen while authentication is checked.
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>MyDosth</Text>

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

  // If network was offline during restoration, provide retry option and deny unverified access
  if (isNetworkOffline) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>MyDosth</Text>
        <Text style={styles.subtitle}>
          Unable to connect to the server. Please check your connection.
        </Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => void restoreSession()}
          accessibilityRole="button"
          accessibilityLabel="Retry Connection"
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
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

  // Helper dashboard navigation with approval status verification.
  if (user.role === 'HELPER') {
    if (user.approvalStatus === 'APPROVED') {
      return <Redirect href="/helper/(tabs)" />;
    }
    if (user.approvalStatus === 'PENDING_APPROVAL') {
      return <Redirect href="/helper/kyc" />;
    }
    // Rejected, suspended, or unapproved helpers cannot access protected screens
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    gap: 16,
    paddingHorizontal: 24,
  },

  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },

  retryText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
