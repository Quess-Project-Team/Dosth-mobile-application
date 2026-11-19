
import React from 'react';

import {
  Pressable,
  ScrollView,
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
import { COLORS } from '../../constants/theme';
import { styles } from '../../styles/customer/customerNoHelper.styles';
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
                    color="#6D4DB3"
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
              color="#6D4DB3"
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