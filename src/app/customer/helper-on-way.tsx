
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
import Ionicons from '@expo/vector-icons/Ionicons';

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

const STATUS_STEPS = [
  'Assigned',
  'On the way',
  'Arrived',
  'Started',
] as const;

const DEMO_HELPER = {
  name: 'Ravi K.',
  initials: 'RK',
  rating: '4.8',
  jobs: 126,
};

// Sample from the reference design.
// This is not a real booking authorization code.
const DEMO_START_CODE = ['4', '8', '2', '7'];

export default function HelperOnWayScreen() {
  const { height } = useWindowDimensions();
  const params = useLocalSearchParams<BookingParams>();

  const mapHeight = Math.max(
    160,
    Math.min(height * 0.31, 300)
  );

  const handleCallHelper = () => {
    platformAlert.show(
      'Call helper',
      'This is a demo profile. Calling will be available when a real helper is assigned.'
    );
  };

  const handleViewProfile = () => {
    platformAlert.show(
      'Helper profile',
      'Helper profile navigation will be connected during later frontend development.'
    );
  };

  const handleCancelBooking = () => {
    // Release focus before opening the confirmation dialog.
    releaseNavigationFocus();

    platformAlert.confirm(
      'Leave booking preview?',
      'No real booking has been created. Return to Cleaning Booking?',
      () => {
        releaseNavigationFocus();
        router.replace('/customer/booking');
      }
    );
  };

  // Frontend-only demonstration.
  // This does not validate an OTP or start real billing.
  const handlePreviewActiveJob = () => {
    releaseNavigationFocus();

    router.push({
      pathname: '/customer/active-job',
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

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.screen}>
        {/* Illustrative Tracking Map */}
        <View
          style={[
            styles.mapArea,
            { height: mapHeight },
          ]}
        >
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

          {Array.from({ length: 8 }).map(
            (_, index) => (
              <View
                key={`horizontal-${index}`}
                style={[
                  styles.horizontalGridLine,
                  {
                    top: `${
                      ((index + 1) / 9) * 100
                    }%` as `${number}%`,
                  },
                ]}
              />
            )
          )}

          {/* Route Illustration */}
          <View style={styles.routeVertical} />
          <View style={styles.routeCorner} />
          <View style={styles.routeHorizontal} />

          {/* Helper Marker */}
          <View style={styles.helperMarkerOuter}>
            <View style={styles.helperMarker} />
          </View>

          {/* Customer Marker */}
          <View style={styles.customerMarkerOuter}>
            <View style={styles.customerMarker} />
          </View>
        </View>

        {/* Rounded Information Panel */}
        <View style={styles.bottomPanel}>
          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Heading and ETA */}
            <View style={styles.headingRow}>
              <Text style={styles.title}>
                Ravi is on the way
              </Text>

              <View style={styles.etaBadge}>
                <Text style={styles.etaText}>
                  8 min
                </Text>
              </View>
            </View>

            {/* Booking Progress */}
            <View style={styles.statusTracker}>
              {STATUS_STEPS.map((step, index) => {
                const completed = index <= 1;

                return (
                  <View
                    key={step}
                    style={styles.statusItem}
                  >
                    <View
                      style={[
                        styles.statusBar,
                        completed &&
                          styles.statusBarActive,
                      ]}
                    />

                    <Text style={styles.statusLabel}>
                      {step}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Helper Card */}
            <View style={styles.helperCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {DEMO_HELPER.initials}
                </Text>
              </View>

              <View style={styles.helperInfo}>
                <Text style={styles.helperName}>
                  {DEMO_HELPER.name}
                </Text>

                <View style={styles.helperMetaRow}>
                  <Ionicons
                    name="star"
                    size={12}
                    color={COLORS.text}
                  />

                  <Text style={styles.helperMetaText}>
                    {DEMO_HELPER.rating} ·{' '}
                    {DEMO_HELPER.jobs} jobs · Verified ·
                  </Text>

                  <Pressable
                    onPress={handleViewProfile}
                    accessibilityRole="button"
                    accessibilityLabel="View helper profile"
                  >
                    <Text style={styles.profileLink}>
                      View profile
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Sample Start OTP */}
            <View style={styles.otpCard}>
              <Text style={styles.otpTitle}>
                Share this code to start the job
              </Text>

              <View style={styles.otpRow}>
                {DEMO_START_CODE.map((digit, index) => (
                  <View
                    key={index}
                    style={styles.otpBox}
                  >
                    <Text style={styles.otpDigit}>
                      {digit}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={styles.otpDescription}>
                Give it to the helper only after they
                arrive. Billing starts when the code
                is entered.
              </Text>
            </View>

            {/* Demo Disclosure */}
            <View style={styles.demoNotice}>
              <Ionicons
                name="information-circle-outline"
                size={15}
                color={COLORS.primary}
              />

              <Text style={styles.demoNoticeText}>
                UI demo only. Route, ETA, helper and
                start code are examples, not live data.
              </Text>
            </View>
          </ScrollView>

          {/* Fixed Bottom Actions */}
          <View style={styles.footer}>
            {/* Always-visible Page 8 Preview */}
            <Pressable
              style={styles.previewJobButton}
              onPress={handlePreviewActiveJob}
              accessibilityRole="button"
              accessibilityLabel="Preview job in progress"
            >
              <Ionicons
                name="play-circle-outline"
                size={19}
                color={COLORS.primary}
              />

              <Text style={styles.previewJobButtonText}>
                Preview job in progress
              </Text>

              <Ionicons
                name="arrow-forward"
                size={17}
                color={COLORS.primary}
              />
            </Pressable>

            <View style={styles.footerActionsRow}>
              <Pressable
                style={styles.callButton}
                onPress={handleCallHelper}
                accessibilityRole="button"
                accessibilityLabel="Call Ravi"
              >
                <Text style={styles.callButtonText}>
                  Call Ravi
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={handleCancelBooking}
                accessibilityRole="button"
                accessibilityLabel="Cancel booking"
              >
                <Text style={styles.cancelButtonText}>
                  Cancel booking
                </Text>
              </Pressable>
            </View>
          </View>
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

  // MAP

  mapArea: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#E7ECE7',
  },

  verticalGridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#D5DDD5',
  },

  horizontalGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#D5DDD5',
  },

  routeVertical: {
    position: 'absolute',
    left: '24%',
    top: '67%',
    height: '20%',
    width: 3,
    backgroundColor: '#777E80',
  },

  routeCorner: {
    position: 'absolute',
    left: '24%',
    top: '63%',
    width: 17,
    height: 17,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 17,
    borderColor: '#777E80',
  },

  routeHorizontal: {
    position: 'absolute',
    left: '28%',
    top: '63%',
    width: '35%',
    height: 3,
    backgroundColor: '#777E80',
  },

  helperMarkerOuter: {
    position: 'absolute',
    top: '59%',
    left: '60%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  helperMarker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
  },

  customerMarkerOuter: {
    position: 'absolute',
    top: '82%',
    left: '21%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  customerMarker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#17191D',
  },

  // BOTTOM PANEL

  bottomPanel: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
    marginTop: -8,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  panelScroll: {
    flex: 1,
    minHeight: 0,
  },

  panelContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  etaBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
  },

  etaText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  // STATUS TRACKER

  statusTracker: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },

  statusItem: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },

  statusBar: {
    height: 5,
    width: '100%',
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#E1E5E1',
  },

  statusBarActive: {
    backgroundColor: COLORS.primary,
  },

  statusLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // HELPER CARD

  helperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: '#D2E8E4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  helperInfo: {
    flex: 1,
    minWidth: 0,
  },

  helperName: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: 3,
  },

  helperMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 3,
  },

  helperMetaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  profileLink: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },

  // SAMPLE START OTP

  otpCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  otpTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  otpRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  otpBox: {
    width: 49,
    height: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpDigit: {
    fontSize: 25,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.text,
  },

  otpDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },

  // DEMO NOTICE

  demoNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },

  demoNoticeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },

  // FIXED BOTTOM ACTIONS

  footer: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  previewJobButton: {
    minHeight: 46,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
  },

  previewJobButtonText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
    textAlign: 'center',
  },

  footerActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  callButton: {
    flex: 1,
    minHeight: 43,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
  },

  callButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  cancelButton: {
    flex: 1,
    minHeight: 43,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
  },

  cancelButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.error,
  },
});
