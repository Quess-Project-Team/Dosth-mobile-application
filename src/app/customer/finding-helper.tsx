
import React from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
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

  // UPDATED: Release browser focus before returning to Page 4.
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

  // UPDATED: Release focus before navigating to Page 6.
  const handleNoHelperPreview = () => {
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/no-helper',
      params: bookingParams,
    });
  };

  // UPDATED: Release focus before navigating to Page 7.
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
                {/* Navigate to Page 6 */}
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

                {/* Navigate to Page 7 */}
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E7ECE7',
  },

  screen: {
    flex: 1,
    backgroundColor: '#E7ECE7',
  },

  // MAP BACKGROUND

  mapArea: {
    flex: 1,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#E7ECE7',
  },

  verticalGridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#D3DCD3',
  },

  horizontalGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#D3DCD3',
  },

  // RADAR SEARCH CIRCLES

  outerRing: {
    borderWidth: 1.5,
    borderColor: '#A7CBC5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  middleRing: {
    borderWidth: 1.5,
    borderColor: '#70B1A6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerRing: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  centerPinOuter: {
    width: 23,
    height: 23,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
  },

  centerPin: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
  },

  helperDotOne: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#171B1F',
    borderWidth: 1,
    borderColor: COLORS.surface,
    top: '32%',
    left: '22%',
  },

  helperDotTwo: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#171B1F',
    borderWidth: 1,
    borderColor: COLORS.surface,
    top: '15%',
    right: '27%',
  },

  helperDotThree: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#171B1F',
    borderWidth: 1,
    borderColor: COLORS.surface,
    bottom: '9%',
    left: '54%',
  },

  // BOTTOM INFORMATION PANEL

  bottomPanel: {
    width: '100%',
    maxWidth: 600,
    maxHeight: '72%',
    alignSelf: 'center',
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },

  panelScroll: {
    flexGrow: 0,
  },

  panelContent: {
    paddingBottom: SPACING.xs,
  },

  title: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
    marginBottom: 10,
  },

  description: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },

  // PROGRESS BAR

  progressTrack: {
    height: 6,
    width: '100%',
    backgroundColor: '#DFE3DF',
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },

  progressFill: {
    width: '40%',
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },

  // SEARCH INFORMATION

  searchInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  searchInfoText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  // BOOKING SUMMARY

  bookingCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },

  bookingTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 3,
  },

  bookingSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // DEMO OUTCOME BUTTONS

  demoActions: {
    marginBottom: SPACING.md,
  },

  demoActionsTitle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: 4,
  },

  demoActionsDescription: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },

  demoActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  demoOutcomeButton: {
    flex: 1,
    minHeight: 43,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
  },

  demoOutcomeText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  demoAcceptedButton: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },

  demoAcceptedText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  // CANCEL ACTION

  cancelButton: {
    minHeight: 47,
    borderWidth: 1,
    borderColor: '#C9D1CB',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
});
