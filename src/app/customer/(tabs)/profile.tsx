
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAuth } from '../../../context/authContext';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../../constants/customerTheme';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const customerName = user?.name?.trim() || 'Dosth Customer';
  const phoneNumber = user?.phoneNumber || 'Not available';

  const handleLogout = () => {
    Alert.alert(
      'Log out?',
      'Are you sure you want to log out of your account?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
            } catch {
              Alert.alert(
                'Error',
                'Unable to log out. Please try again.'
              );
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>
          Profile
        </Text>

        {/* Customer summary */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={32}
              color={CUSTOMER_COLORS.primary}
            />
          </View>

          <Text style={styles.customerName}>
            {customerName}
          </Text>

          <Text style={styles.customerPhone}>
            {user?.phoneNumber
              ? `+91 ${phoneNumber}`
              : phoneNumber}
          </Text>
        </View>

        {/* Account details */}
        <Text style={styles.sectionTitle}>
          Account details
        </Text>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="person-outline"
                size={20}
                color={CUSTOMER_COLORS.primary}
              />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>
                Full name
              </Text>
              <Text style={styles.detailValue}>
                {customerName}
              </Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="call-outline"
                size={20}
                color={CUSTOMER_COLORS.primary}
              />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>
                Mobile number
              </Text>
              <Text style={styles.detailValue}>
                {user?.phoneNumber
                  ? `+91 ${phoneNumber}`
                  : phoneNumber}
              </Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={CUSTOMER_COLORS.primary}
              />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>
                Account type
              </Text>
              <Text style={styles.detailValue}>
                Customer
              </Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <Pressable
          style={[
            styles.logoutButton,
            isLoggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          {isLoggingOut ? (
            <ActivityIndicator color="#B91C1C" />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={20}
                color="#B91C1C"
              />
              <Text style={styles.logoutText}>
                Log out
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CUSTOMER_COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: CUSTOMER_SPACING.lg,
    paddingTop: CUSTOMER_SPACING.lg,
    paddingBottom: CUSTOMER_SPACING.xl,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: CUSTOMER_SPACING.lg,
  },

  profileCard: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.lg,
    padding: CUSTOMER_SPACING.lg,
    alignItems: 'center',
    marginBottom: CUSTOMER_SPACING.xl,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E5F5F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: CUSTOMER_SPACING.md,
  },

  customerName: {
    fontSize: 20,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
    textAlign: 'center',
  },

  customerPhone: {
    fontSize: 14,
    color: CUSTOMER_COLORS.textSecondary,
    marginTop: CUSTOMER_SPACING.xs,
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: CUSTOMER_SPACING.md,
  },

  detailsCard: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderRadius: CUSTOMER_RADIUS.lg,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    paddingHorizontal: CUSTOMER_SPACING.md,
    marginBottom: CUSTOMER_SPACING.lg,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: CUSTOMER_SPACING.md,
  },

  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: '#E5F5F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: CUSTOMER_SPACING.md,
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: 12,
    color: CUSTOMER_COLORS.textSecondary,
    marginBottom: 4,
  },

  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: CUSTOMER_COLORS.textPrimary,
  },

  rowDivider: {
    height: 1,
    backgroundColor: CUSTOMER_COLORS.border,
    marginLeft: 56,
  },

  logoutButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: CUSTOMER_SPACING.sm,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: CUSTOMER_RADIUS.md,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B91C1C',
  },

  disabledButton: {
    opacity: 0.6,
  },
});
