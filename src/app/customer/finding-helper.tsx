
import React from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { styles } from '../../styles/customer/customerFindingHelper.styles';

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

export default function FindingHelperScreen() {
  const { width, height } = useWindowDimensions();

  // Receive all booking details from Page 4.
  const params = useLocalSearchParams<BookingParams>();

  const {
    service,
    bookingType,
    estimatedHours,
    estimatedTotal,
  } = params;

  // Calculate responsive search-circle dimensions.
  const ringSize = Math.min(
    Math.max(width - 48, 180),
    310,
    Math.max(height * 0.45, 180)
  );

  // Validate values used for display.
  const duration = Number(estimatedHours);
  const total = Number(estimatedTotal);

  const durationText =
    estimatedHours &&
    Number.isFinite(duration) &&
    duration >= 1
      ? `${duration} hour${duration === 1 ? '' : 's'}`
      : 'Duration unavailable';

  const totalText =
    estimatedTotal &&
    Number.isFinite(total) &&
    total >= 0
      ? `₹${total}`
      : 'Estimate unavailable';

  const serviceName = service || 'Cleaning';

  const bookingTime =
    bookingType === 'SCHEDULE'
      ? 'Scheduled'
      : 'Now';

  // Preserve booking details across demo screens.
  const bookingParams = {
    ...(params.service
      ? { service: params.service }
      : {}),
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
  };

  // Release focus before returning to booking.
  const handleCancel = () => {
    platformAlert.confirm(
      'Cancel helper search?',
      'Do you want to stop the helper-search preview and return to booking details?',
      () => {
        releaseNavigationFocus();
        router.replace('/customer/booking');
      }
    );
  };

  // Navigate to No Helper screen.
  const handleNoHelperPreview = () => {
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/no-helper',
      params: bookingParams,
    });
  };

  // Navigate to Helper on the Way screen.
  const handleHelperAcceptedPreview = () => {
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/helper-on-way',
      params: bookingParams,
    });
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.screen}>
        {/* Map-style Background */}
        <View style={styles.mapArea}>
          {/* Vertical Grid Lines */}
          {Array.from({ length: 8 }).map(
            (_, index) => (
              <View
                key={`vertical-${index}`}
                style={[
                  styles.verticalGridLine,
                  {
                    left: `${
                      ((index + 1) / 9) * 100
                    }%` as `${number}%`,
                  },
                ]}
              />
            )
          )}

          {/* Horizontal Grid Lines */}
          {Array.from({ length: 11 }).map(
            (_, index) => (
              <View
                key={`horizontal-${index}`}
                style={[
                  styles.horizontalGridLine,
                  {
                    top: `${
                      ((index + 1) / 12) * 100
                    }%` as `${number}%`,
                  },
                ]}
              />
            )
          )}

          {/* Radar-style Search Rings */}
          <View
            style={[
              styles.outerRing,
              {
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
              },
            ]}
          >
            {/* Illustrative helper location dots */}
            <View style={styles.helperDotOne} />
            <View style={styles.helperDotTwo} />
            <View style={styles.helperDotThree} />

            <View
              style={[
                styles.middleRing,
                {
                  width: ringSize * 0.67,
                  height: ringSize * 0.67,
                  borderRadius: ringSize * 0.335,
                },
              ]}
            >
              <View
                style={[
                  styles.innerRing,
                  {
                    width: ringSize * 0.335,
                    height: ringSize * 0.335,
                    borderRadius: ringSize * 0.1675,
                  },
                ]}
              >
                <View style={styles.centerPinOuter}>
                  <View style={styles.centerPin} />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Rounded Bottom Information Panel */}
        <View style={styles.bottomPanel}>
          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Heading */}
            <Text style={styles.title}>
              Finding a helper near you
            </Text>

            <Text style={styles.description}>
              Preview of nearby helper matching.
              No real request has been sent.
            </Text>

            {/* Illustrative Progress Bar */}
            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>

            {/* Search Information */}
            <View style={styles.searchInfoRow}>
              <Text style={styles.searchInfoText}>
                Example search area: 3 km
              </Text>

              <Text style={styles.searchInfoText}>
                Demo preview
              </Text>
            </View>

            {/* Booking Summary */}
            <View style={styles.bookingCard}>
              <Text style={styles.bookingTitle}>
                {serviceName} · {bookingTime}
              </Text>

              <Text style={styles.bookingSubtitle}>
                {durationText} estimated · {totalText}
              </Text>
            </View>

            {/* Frontend Demo Outcome Controls */}
            <View style={styles.demoActions}>
              <Text style={styles.demoActionsTitle}>
                Test matching outcome
              </Text>

              <Text style={styles.demoActionsDescription}>
                Select a demonstration result to
                preview the next customer screen.
              </Text>

              <View style={styles.demoActionsRow}>
                {/* Navigate to No Helper */}
                <Pressable
                  style={styles.demoOutcomeButton}
                  onPress={handleNoHelperPreview}
                  accessibilityRole="button"
                  accessibilityLabel="Preview no helper available"
                >
                  <Text style={styles.demoOutcomeText}>
                    No helper
                  </Text>
                </Pressable>

                {/* Navigate to Helper on the Way */}
                <Pressable
                  style={[
                    styles.demoOutcomeButton,
                    styles.demoAcceptedButton,
                  ]}
                  onPress={handleHelperAcceptedPreview}
                  accessibilityRole="button"
                  accessibilityLabel="Preview helper accepted"
                >
                  <Text style={styles.demoAcceptedText}>
                    Helper accepted
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Cancel Request */}
            <Pressable
              style={styles.cancelButton}
              onPress={handleCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel helper search preview"
            >
              <Text style={styles.cancelButtonText}>
                Cancel request
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}
