
import React, { useState } from 'react';

import {
  ActivityIndicator,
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
import { platformAlert } from '../../../utils/platformAlert';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../../constants/theme';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const customerName =
    user?.name?.trim() || 'Dosth Customer';

  const phoneNumber =
    user?.phoneNumber || 'Not available';

  // Perform logout after the user confirms.
  const performLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    try {
      setIsLoggingOut(true);

      await logout();
    } catch {
      platformAlert.show(
        'Error',
        'Unable to log out. Please try again.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Display a confirmation on web and mobile.
  const handleLogout = () => {
    if (isLoggingOut) {
      return;
    }

    platformAlert.confirm(
      'Log out?',
      'Are you sure you want to log out of your account?',
      () => {
        void performLogout();
      }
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
        {/* Page Header */}
        <Text style={styles.headerTitle}>
          Profile
        </Text>

        {/* Customer Summary */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={32}
              color={COLORS.primary}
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

        {/* Account Details */}
        <Text style={styles.sectionTitle}>
          Account details
        </Text>

        <View style={styles.detailsCard}>
          {/* Full Name */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="person-outline"
                size={20}
                color={COLORS.primary}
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

          {/* Mobile Number */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="call-outline"
                size={20}
                color={COLORS.primary}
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

          {/* Account Type */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={COLORS.primary}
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
          accessibilityState={{
            disabled: isLoggingOut,
          }}
        >
          {isLoggingOut ? (
            <ActivityIndicator color={COLORS.error} />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={20}
                color={COLORS.error}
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
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },

  profileCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  customerName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    textAlign: 'center',
  },

  customerPhone: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },

  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },

  detailValue: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  rowDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginLeft: 56,
  },

  logoutButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.errorLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: BORDER_RADIUS.md,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.error,
  },

  disabledButton: {
    opacity: 0.6,
  },
});
