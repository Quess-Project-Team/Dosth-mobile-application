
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
type ActivityRecord = {
  id: number;
  service: string;
  status: 'Paid' | 'Cancelled' | 'No helper found';
  details: string;
  summary: string;
  amount: number;
};

const PAST_BOOKINGS: ActivityRecord[] = [
  {
    id: 1,
    service: 'Cleaning',
    status: 'Paid',
    details: 'Today, 4:30 PM · Ravi K.',
    summary: '1 h 20 min · billed 90 min',
    amount: 450,
  },
  {
    id: 2,
    service: 'Handyman',
    status: 'Cancelled',
    details: '28 Oct, 11:00 AM · Cancelled by you before start',
    summary: 'No charge',
    amount: 0,
  },
  {
    id: 3,
    service: 'Errands',
    status: 'No helper found',
    details: '22 Oct, 6:10 PM',
    summary: 'Nothing was charged',
    amount: 0,
  },
  {
    id: 4,
    service: 'Cleaning',
    status: 'Paid',
    details: '15 Oct, 10:00 AM · Meena S. · Rated 5 stars',
    summary: '2 h · billed 120 min',
    amount: 600,
  },
];

export default function CustomerActivityScreen() {
  const [selectedTab, setSelectedTab] =
    useState<ActivityTab>('past');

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

        {/* Activity content */}
        {isActive ? (
          <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="time-outline"
                size={28}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.emptyTitle}>
              No active bookings
            </Text>

            <Text style={styles.emptyDescription}>
              Your ongoing service bookings will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.activityList}>
            {PAST_BOOKINGS.map((item) => {
              const backgroundColor =
                item.status === 'Paid'
                  ? '#DCFCE7'
                  : item.status === 'Cancelled'
                    ? '#FEE2E2'
                    : '#FEF3C7';

              const textColor =
                item.status === 'Paid'
                  ? '#166534'
                  : item.status === 'Cancelled'
                    ? '#991B1B'
                    : '#92400E';

              return (
                <View key={item.id} style={styles.activityCard}>
                  <View style={styles.activityHeader}>
                    <Text style={styles.serviceName}>
                      {item.service}
                    </Text>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: textColor },
                        ]}
                      >
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.activityDetails}>
                    {item.details}
                  </Text>

                  <View style={styles.activityFooter}>
                    <Text style={styles.activitySummary}>
                      {item.summary}
                    </Text>

                    <Text style={styles.activityAmount}>
                      ₹{item.amount}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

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

activityList: {
  gap: 12,
},

activityCard: {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 15,
  paddingHorizontal: 14,
  paddingVertical: 13,
},

activityHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  marginBottom: 7,
},

serviceName: {
  flexShrink: 1,
  fontSize: 14,
  fontWeight: FONT_WEIGHT.semibold,
  color: COLORS.text,
},

statusBadge: {
  borderRadius: 18,
  paddingHorizontal: 10,
  paddingVertical: 5,
},

statusText: {
  fontSize: 11,
  fontWeight: FONT_WEIGHT.semibold,
},

activityDetails: {
  fontSize: 12,
  lineHeight: 18,
  color: COLORS.textSecondary,
  marginBottom: 5,
},

activityFooter: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
},

activitySummary: {
  flex: 1,
  fontSize: 12,
  lineHeight: 17,
  color: COLORS.textSecondary,
},

activityAmount: {
  fontSize: 14,
  fontWeight: FONT_WEIGHT.bold,
  color: COLORS.text,
},

});
