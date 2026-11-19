
import React from 'react';
import {
  Pressable,
  ScrollView,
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
import { COLORS } from '../../constants/theme';
import { styles } from '../../styles/customer/customerHelperOnWay.styles';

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
                color="#E5A000"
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
                color="#392276"
              />

              <Text style={styles.previewJobButtonText}>
                Preview job in progress
              </Text>

              <Ionicons
                name="arrow-forward"
                size={17}
                color="#392276"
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