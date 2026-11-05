
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../../constants/customerTheme';

// Temporary service data based on the UI reference.
// Replace with approved backend data during integration.
const SERVICES = [
  {
    id: 'cleaning',
    title: 'Cleaning',
    rate: '₹300',
    icon: 'sparkles',
  },
  {
    id: 'handyman',
    title: 'Handyman',
    rate: '₹350',
    icon: 'construct-outline',
  },
  {
    id: 'errands',
    title: 'Errands',
    rate: '₹250',
    icon: 'bag-handle-outline',
  },
  {
    id: 'emergency',
    title: 'Emergency help',
    rate: '₹400',
    icon: 'medkit-outline',
  },
] as const;

export default function CustomerHomeScreen() {
  const showUpcomingScreen = (screenName: string) => {
    Alert.alert(
      screenName,
      'This feature will be connected in a future development step.'
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="dark" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.brandName}>
              Dosth
            </Text>

            <Pressable
              style={styles.notificationButton}
              onPress={() =>
                showUpcomingScreen('Notifications')
              }
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              hitSlop={8}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={CUSTOMER_COLORS.textPrimary}
              />
            </Pressable>
          </View>

          {/* Service Address Below Dosth */}
          <Pressable
            style={styles.locationContainer}
            onPress={() =>
              showUpcomingScreen('Service location')
            }
            accessibilityRole="button"
            accessibilityLabel="Choose service location"
          >
            <Text style={styles.locationLabel}>
              Service address
            </Text>

            <View style={styles.locationRow}>
              <Ionicons
                name="location-outline"
                size={17}
                color={CUSTOMER_COLORS.primary}
              />

              <Text
                style={styles.locationText}
                numberOfLines={2}
              >
                Choose your service location
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          <Text style={styles.pageTitle}>
            What do you need{'\n'}help with?
          </Text>

          {/* Quick Booking */}
          <View style={styles.bookingCard}>
            <Text style={styles.bookingTitle}>
              Need someone now?
            </Text>

            <Text style={styles.bookingDescription}>
              Find a verified helper nearby.
              Review the service details before booking.
            </Text>

            <Pressable
              style={styles.bookButton}
              onPress={() =>
                showUpcomingScreen('Book now')
              }
              accessibilityRole="button"
              accessibilityLabel="Book now"
            >
              <Text style={styles.bookButtonText}>
                Book now
              </Text>

              <Ionicons
                name="arrow-forward"
                size={18}
                color={CUSTOMER_COLORS.primary}
              />
            </Pressable>
          </View>

          {/* Services Heading */}
          <View style={styles.servicesHeader}>
            <Text style={styles.sectionTitle}>
              Services
            </Text>

            <Text style={styles.hourlyRateLabel}>
              Hourly rate
            </Text>
          </View>

          {/* Two-Column Service Grid */}
          <View style={styles.servicesGrid}>
            {SERVICES.map((service) => (
              <Pressable
                key={service.id}
                style={styles.serviceCard}
                onPress={() =>
                  showUpcomingScreen(service.title)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  `${service.title}, ${service.rate} per hour`
                }
              >
                <View style={styles.serviceIconContainer}>
                  <Ionicons
                    name={service.icon}
                    size={22}
                    color={CUSTOMER_COLORS.primary}
                  />
                </View>

                <Text style={styles.serviceTitle}>
                  {service.title}
                </Text>

                <Text style={styles.serviceRate}>
                  {service.rate} / hour
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Browse Helpers */}
          <Pressable
            style={styles.browseCard}
            onPress={() =>
              showUpcomingScreen('Browse helpers')
            }
            accessibilityRole="button"
            accessibilityLabel="Browse helpers"
          >
            <View style={styles.browseIconContainer}>
              <Ionicons
                name="people-outline"
                size={22}
                color={CUSTOMER_COLORS.primary}
              />
            </View>

            <View style={styles.browseTextContainer}>
              <Text style={styles.browseTitle}>
                Browse helpers
              </Text>

              <Text style={styles.browseDescription}>
                Explore helper profiles and reviews.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={19}
              color={CUSTOMER_COLORS.primary}
            />
          </Pressable>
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

  container: {
    flex: 1,
    backgroundColor: CUSTOMER_COLORS.background,
  },

  content: {
    paddingBottom: CUSTOMER_SPACING.lg,
  },

  // Header
  header: {
    backgroundColor: CUSTOMER_COLORS.surface,
    paddingHorizontal: CUSTOMER_SPACING.md,
    paddingTop: CUSTOMER_SPACING.sm,
    paddingBottom: CUSTOMER_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: CUSTOMER_COLORS.border,
  },

  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brandName: {
    fontSize: 25,
    fontWeight: '800',
    color: CUSTOMER_COLORS.primary,
    letterSpacing: -0.5,
  },

  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    backgroundColor: CUSTOMER_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Service Address
  locationContainer: {
    marginTop: CUSTOMER_SPACING.sm,
    alignSelf: 'stretch',
  },

  locationLabel: {
    fontSize: 11,
    color: CUSTOMER_COLORS.textSecondary,
    marginBottom: 4,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CUSTOMER_SPACING.xs,
  },

  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: CUSTOMER_COLORS.textPrimary,
    flexShrink: 1,
  },

  // Main Content
  mainContent: {
    paddingHorizontal: CUSTOMER_SPACING.md,
    paddingTop: CUSTOMER_SPACING.md,
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: CUSTOMER_SPACING.md,
  },

  // Booking Card
  bookingCard: {
    backgroundColor: CUSTOMER_COLORS.primary,
    borderRadius: CUSTOMER_RADIUS.lg,
    padding: CUSTOMER_SPACING.md,
    marginBottom: CUSTOMER_SPACING.lg,
  },

  bookingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: CUSTOMER_COLORS.surface,
  },

  bookingDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: '#E3F5F1',
    marginTop: CUSTOMER_SPACING.sm,
    marginBottom: CUSTOMER_SPACING.md,
  },

  bookButton: {
    backgroundColor: CUSTOMER_COLORS.surface,
    borderRadius: CUSTOMER_RADIUS.md,
    minHeight: 46,
    paddingHorizontal: CUSTOMER_SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: CUSTOMER_SPACING.sm,
  },

  bookButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: CUSTOMER_COLORS.primary,
  },

  // Services
  servicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: CUSTOMER_SPACING.md,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
  },

  hourlyRateLabel: {
    fontSize: 12,
    color: CUSTOMER_COLORS.textSecondary,
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: CUSTOMER_SPACING.md,
  },

  serviceCard: {
    width: '48%',
    minHeight: 120,
    backgroundColor: CUSTOMER_COLORS.surface,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.lg,
    padding: 12,
    justifyContent: 'space-between',
  },

  serviceIconContainer: {
    width: 36,
    height: 36,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: '#E5F5F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: CUSTOMER_SPACING.sm,
  },

  serviceTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
    marginBottom: 3,
  },

  serviceRate: {
    fontSize: 12,
    fontWeight: '500',
    color: CUSTOMER_COLORS.textSecondary,
  },

  // Browse Helpers
  browseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CUSTOMER_COLORS.surface,
    borderWidth: 1,
    borderColor: CUSTOMER_COLORS.border,
    borderRadius: CUSTOMER_RADIUS.lg,
    padding: 12,
    gap: CUSTOMER_SPACING.md,
    minHeight: 72,
  },

  browseIconContainer: {
    width: 42,
    height: 42,
    borderRadius: CUSTOMER_RADIUS.md,
    backgroundColor: '#E5F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  browseTextContainer: {
    flex: 1,
  },

  browseTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: CUSTOMER_COLORS.textPrimary,
  },

  browseDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: CUSTOMER_COLORS.textSecondary,
    marginTop: CUSTOMER_SPACING.xs,
  },
});
