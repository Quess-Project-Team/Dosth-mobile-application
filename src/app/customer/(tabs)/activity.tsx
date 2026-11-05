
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
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../../constants/theme';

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
            accessibilityState={{
              selected: isActive,
            }}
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
            accessibilityState={{
              selected: !isActive,
            }}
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
              color={COLORS.primary}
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
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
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

  // Rounded segmented control
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },

  selectedTab: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  tabText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },

  selectedTabText: {
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  // Empty bookings card
  emptyState: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xl,
  },

  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
    marginBottom: SPACING.md,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    maxWidth: 280,
  },
});
