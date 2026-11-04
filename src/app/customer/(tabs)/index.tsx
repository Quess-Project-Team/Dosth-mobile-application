
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../../../context/authContext';
import SearchBar from '../../../components/customer/SearchBar';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../../constants/customerTheme';

export default function CustomerHomeScreen() {
  const { user } = useAuth();

  // Stores the search text entered by the customer
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="light" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* DOSTH Header */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.welcomeLabel}>
                WELCOME TO
              </Text>

              <Text style={styles.brandName}>
                DOSTH
              </Text>
            </View>

            <View style={styles.profileCircle}>
              <Text style={styles.profileLetter}>
                {user?.name?.charAt(0).toUpperCase() || 'C'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Customer Greeting */}
          <Text style={styles.greeting}>
            Hello, {user?.name || 'Customer'}!
          </Text>

          <Text style={styles.subtitle}>
            Find trusted helpers for your everyday needs.
          </Text>

          {/* Location Placeholder */}
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>
              📍
            </Text>

            <Text style={styles.locationText}>
              Choose your service location
            </Text>
          </View>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Our Services
          </Text>

          <Text style={styles.sectionSubtitle}>
            Service categories will appear here.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CUSTOMER_COLORS.primary,
  },

  container: {
    flex: 1,
    backgroundColor: CUSTOMER_COLORS.background,
  },

  content: {
    flexGrow: 1,
  },

  header: {
    backgroundColor: CUSTOMER_COLORS.primary,

    // Slightly lower header content for better alignment
    paddingTop: CUSTOMER_SPACING.xl,
    paddingHorizontal: CUSTOMER_SPACING.lg,
    paddingBottom: CUSTOMER_SPACING.lg,

    borderBottomLeftRadius: CUSTOMER_RADIUS.xl,
    borderBottomRightRadius: CUSTOMER_RADIUS.xl,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  welcomeLabel: {
    fontSize: 12,
    color: '#DFD5F5',
    letterSpacing: 2,
  },

  brandName: {
    fontSize: 30,
    fontWeight: '800',
    color: CUSTOMER_COLORS.surface,
  },

  profileCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CUSTOMER_COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileLetter: {
    fontSize: 20,
    fontWeight: '700',
    color: CUSTOMER_COLORS.surface,
  },

  divider: {
    height: 1,
    backgroundColor: CUSTOMER_COLORS.secondary,
    marginVertical: CUSTOMER_SPACING.lg,
  },

  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: CUSTOMER_COLORS.surface,
  },

  subtitle: {
    fontSize: 14,
    color: '#E6DDF8',
    marginTop: CUSTOMER_SPACING.sm,
    lineHeight: 21,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: CUSTOMER_SPACING.lg,
    gap: CUSTOMER_SPACING.sm,
  },

  locationIcon: {
    fontSize: 18,
  },

  locationText: {
    fontSize: 14,
    color: CUSTOMER_COLORS.surface,
    fontWeight: '500',
    flexShrink: 1,
  },

  section: {
    padding: CUSTOMER_SPACING.lg,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
  },

  sectionSubtitle: {
    fontSize: 14,
    color: CUSTOMER_COLORS.textSecondary,
    marginTop: CUSTOMER_SPACING.sm,
  },
});
