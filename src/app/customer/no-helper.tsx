
import React from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../components/common/AppButton';

// Release browser keyboard focus before navigating.
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../constants/theme';

type BookingParams = {
  service?: string;
  tasks?: string;
  bookingType?: string;
  address?: string;
  estimatedHours?: string;
  estimatedTotal?: string;
  scheduledDate?: string;
  scheduledTime?: string;
};

export default function NoHelperScreen() {
  // Preserve booking details passed from Page 5.
  const params = useLocalSearchParams<BookingParams>();

  // Reopen the demonstration matching screen.
  const handleTryAgain = () => {
    releaseNavigationFocus();

    router.replace({
      pathname: '/customer/finding-helper',
      params: {
        service: params.service || 'Cleaning',
        ...(params.tasks
          ? { tasks: params.tasks }
          : {}),
        ...(params.bookingType
          ? { bookingType: params.bookingType }
          : {}),
        ...(params.address
          ? { address: params.address }
          : {}),
        ...(params.estimatedHours
          ? { estimatedHours: params.estimatedHours }
          : {}),
        ...(params.estimatedTotal
          ? { estimatedTotal: params.estimatedTotal }
          : {}),
        ...(params.scheduledDate
          ? { scheduledDate: params.scheduledDate }
          : {}),
        ...(params.scheduledTime
          ? { scheduledTime: params.scheduledTime }
          : {}),
      },
    });
  };

  // Return to the booking form to select Schedule.
  const handleScheduleLater = () => {
    releaseNavigationFocus();

    router.replace('/customer/booking');
  };

  // Return to the existing Customer Home tab.
  const handleBackHome = () => {
    releaseNavigationFocus();

    router.replace('/customer/(tabs)');
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Empty State */}
        <View style={styles.mainContent}>
          {/* Unavailable Helper Illustration */}
          <View style={styles.illustrationContainer}>
            <View style={styles.outerCircle}>
              <View style={styles.middleCircle}>
                <View style={styles.innerCircle}>
                  <Ionicons
                    name="person-outline"
                    size={56}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.unavailableIcon}>
                  <Ionicons
                    name="close"
                    size={22}
                    color={COLORS.surface}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Main Heading */}
          <Text style={styles.title}>
            No helper available{'\n'}right now
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            In this example, no nearby helper could
            accept your request. You can try again
            or schedule the service for later.
          </Text>

          {/* Example Search Information */}
          <View style={styles.searchInfo}>
            <Ionicons
              name="location-outline"
              size={17}
              color={COLORS.textSecondary}
            />

            <Text style={styles.searchInfoText}>
              Example search area: up to 6 km
            </Text>
          </View>

          {/* Payment Information */}
          <View style={styles.paymentStatus}>
            <Ionicons
              name="checkmark-circle"
              size={21}
              color={COLORS.primary}
            />

            <Text style={styles.paymentText}>
              Nothing was charged
            </Text>
          </View>

          {/* Development Status */}
          <Text style={styles.demoNotice}>
            Demo preview only. No helper search,
            booking or payment has been processed.
          </Text>
        </View>

        {/* Bottom Actions */}
        <View style={styles.actions}>
          <AppButton
            title="Try again"
            onPress={handleTryAgain}
            variant="primary"
            size="medium"
            fullWidth
            style={styles.primaryButton}
          />

          <Pressable
            style={styles.secondaryButton}
            onPress={handleScheduleLater}
            accessibilityRole="button"
            accessibilityLabel="Schedule for later"
          >
            <Text style={styles.secondaryButtonText}>
              Schedule for later
            </Text>
          </Pressable>

          <Pressable
            style={styles.homeButton}
            onPress={handleBackHome}
            accessibilityRole="button"
            accessibilityLabel="Back to home"
          >
            <Text style={styles.homeButtonText}>
              Back to home
            </Text>
          </Pressable>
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
  },

  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    justifyContent: 'space-between',
  },

  mainContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },

  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },

  outerCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  middleCircle: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerCircle: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  unavailableIcon: {
    position: 'absolute',
    bottom: 16,
    right: 9,
    width: 37,
    height: 37,
    borderRadius: 19,
    backgroundColor: COLORS.error,
    borderWidth: 3,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },

  description: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: SPACING.lg,
  },

  searchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  searchInfoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  paymentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },

  paymentText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  demoNotice: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },

  actions: {
    gap: SPACING.sm,
  },

  primaryButton: {
    minHeight: 50,
    borderRadius: BORDER_RADIUS.md,
  },

  secondaryButton: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryButtonText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  homeButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  homeButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
  },
});
