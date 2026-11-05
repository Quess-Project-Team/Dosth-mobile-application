
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../../constants/customerTheme';

type ActivityTab = 'active' | 'past';

export default function CustomerActivityScreen() {
  const [selectedTab, setSelectedTab] =
    useState<ActivityTab>('active');

  const isActive = selectedTab === 'active';

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Heading */}
        <Text style={styles.headerTitle}>
          Activity
        </Text>

        {/* Active / Past Selector */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[
              styles.tab,
              isActive && styles.selectedTab,
            ]}
            onPress={() => setSelectedTab('active')}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.tabText,
                isActive && styles.selectedTabText,
              ]}
            >
              Active
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.tab,
              !isActive && styles.selectedTab,
            ]}
            onPress={() => setSelectedTab('past')}
            accessibilityRole="tab"
            accessibilityState={{ selected: !isActive }}
          >
            <Text
              style={[
                styles.tabText,
                !isActive && styles.selectedTabText,
              ]}
            >
              Past
            </Text>
          </Pressable>
        </View>

        {/* Empty State */}
        <View style={styles.emptyState}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={
                isActive
                  ? 'time-outline'
                  : 'receipt-outline'
              }
              size={28}
              color={CUSTOMER_COLORS.primary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            {isActive
              ? 'No active bookings'
              : 'No past bookings'}
          </Text>

          <Text style={styles.emptyDescription}>
            {isActive
              ? 'Your ongoing service bookings will appear here.'
              : 'Your completed and previous bookings will appear here.'}
          </Text>
        </View>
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
    backgroundColor: CUSTOMER_COLORS.background,
  },

  scrollContent: {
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

  // Rounded segmented control
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#E9ECE8',
    borderRadius: CUSTOMER_RADIUS.md,
    padding: 4,
    marginBottom: CUSTOMER_SPACING.lg,
  },

  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CUSTOMER_RADIUS.sm,
  },

  selectedTab: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
  },

  tabText: {
    fontSize: 15,
    fontWeight: '500',
    color: CUSTOMER_COLORS.textSecondary,
  },

  selectedTabText: {
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
  },

  // Empty bookings card
  emptyState: {
    alignItems: 'center',
    backgroundColor: CUSTOMER_COLORS.surface,
    borderRadius: CUSTOMER_RADIUS.lg,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    paddingHorizontal: CUSTOMER_SPACING.md,
    paddingVertical: CUSTOMER_SPACING.xl,
  },

  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5F5F1',
    marginBottom: CUSTOMER_SPACING.md,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: CUSTOMER_COLORS.textSecondary,
    textAlign: 'center',
    marginTop: CUSTOMER_SPACING.sm,
    maxWidth: 280,
  },
});
