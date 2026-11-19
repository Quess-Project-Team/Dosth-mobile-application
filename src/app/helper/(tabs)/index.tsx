import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '../../../context/authContext';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import HelperHeader from '../../../components/helper/dashboard/HelperHeader';
import AvailabilityCard from '../../../components/helper/dashboard/AvailabilityCard';
import TodayStats from '../../../components/helper/dashboard/TodayStats';
import HelperStanding from '../../../components/helper/dashboard/HelperStanding';
import ServicesOffered from '../../../components/helper/dashboard/ServicesOffered';
import LocationPreview from '../../../components/helper/dashboard/LocationPreview';
import WaitingForJob from '../../../components/helper/dashboard/WaitingForJob';

import { useRouter } from 'expo-router';

import AppButton from '../../../components/common/AppButton';
import JobRequestSheet from '../../../components/helper/jobs/JobRequestSheet';
import JobNavigationSheet from '../../../components/helper/jobs/JobNavigationSheet';
import StartJobCode from '../../../components/helper/jobs/StartJobCode';
import JobTimer from '../../../components/helper/jobs/JobTimer';
import JobCompletionCard from '../../../components/helper/jobs/JobCompletionCard';

type JobStage = 'navigation' | 'otp' | 'active' | 'completed';

export default function HelperHomeScreen() {
  const { user } = useAuth();

  const [isOnline, setIsOnline] = useState(false);
  const [requestVisible, setRequestVisible] = useState(false);
  const [jobAccepted, setJobAccepted] = useState(false);
  const [jobStage, setJobStage] = useState<JobStage>('navigation');
  const [hasShownRequest, setHasShownRequest] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(30);

  const router = useRouter();

  // Show a mock job request 3 seconds after going online.
  useEffect(() => {
    if (!isOnline) {
      setRequestVisible(false);
      setHasShownRequest(false);
      return;
    }

    if (hasShownRequest || jobAccepted) return;

    const timeout = setTimeout(() => {
      setCountdownSeconds(30);
      setRequestVisible(true);
      setHasShownRequest(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [isOnline, hasShownRequest, jobAccepted]);

  // Incoming request countdown.
  useEffect(() => {
    if (!requestVisible) return;

    const interval = setInterval(() => {
      setCountdownSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [requestVisible]);

  // Automatically dismiss expired requests.
  useEffect(() => {
    if (requestVisible && countdownSeconds <= 0) {
      setRequestVisible(false);
    }
  }, [requestVisible, countdownSeconds]);

  const handleReject = () => {
    setRequestVisible(false);
  };

  // Accept incoming job.
  const handleAccept = () => {
    setRequestVisible(false);
    setJobAccepted(true);
    setJobStage('navigation');
  };

  // Helper confirms arrival.
  const handleArrived = () => {
    setJobStage('otp');
  };

  // Return from OTP screen to navigation.
  const handleOtpBack = () => {
    setJobStage('navigation');
  };

  // Correct OTP: start the job.
  const handleStartJob = () => {
    setJobStage('active');
  };

  // Cancel accepted job.
  const handleCancelJob = () => {
    setJobAccepted(false);
    setRequestVisible(false);
    setCountdownSeconds(30);
    setHasShownRequest(false);
    setIsOnline(true);
    setJobStage('navigation');
  };

  // Job completed.
  const handleCompleteJob = () => {
    setJobStage('completed');
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <AppButton
          title="Open Helper KYC"
          onPress={() => router.push('/helper/kyc')}
        />

        {isOnline ? (
          <>
            <LocationPreview
              mode={jobAccepted ? 'navigation' : 'online'}
            />

            <View style={[styles.content, styles.onlineContent]}>
              {!jobAccepted && (
                <AvailabilityCard
                  isOnline={isOnline}
                  onToggle={setIsOnline}
                />
              )}

              {!requestVisible && !jobAccepted && (
                <WaitingForJob />
              )}

              {!jobAccepted && (
                <>
                  <TodayStats showHeading={false} />

                  <Pressable
                    onPress={() => setIsOnline(false)}
                    style={styles.offlineButton}
                    accessibilityRole="button"
                  >
                    <Text style={styles.offlineButtonText}>
                      Go offline
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </>
        ) : (
          <View>
            {/* Full-width Header */}
            <HelperHeader name={user?.name} />

            {/* Padded Dashboard Content */}
            <View style={styles.content}>
              <AvailabilityCard
                isOnline={isOnline}
                onToggle={setIsOnline}
              />

              <TodayStats />

              <HelperStanding />

              <ServicesOffered />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Incoming request */}
      {isOnline && requestVisible && !jobAccepted && (
        <View style={styles.requestOverlay}>
          <JobRequestSheet
            countdownSeconds={countdownSeconds}
            onAccept={handleAccept}
            onReject={handleReject}
          />
        </View>
      )}

      {/* Navigation stage */}
      {isOnline &&
        jobAccepted &&
        jobStage === 'navigation' && (
          <View style={styles.navigationOverlay}>
            <JobNavigationSheet
              onArrived={handleArrived}
              onCancel={handleCancelJob}
            />
          </View>
        )}

      {/* Full-screen OTP verification */}
      <Modal
        visible={isOnline && jobAccepted && jobStage === 'otp'}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleOtpBack}
      >
        <View style={styles.otpModal}>
          <StartJobCode
            onBack={handleOtpBack}
            onStartJob={handleStartJob}
          />
        </View>
      </Modal>

      {/* Active job timer */}
      <Modal
        visible={isOnline && jobAccepted && jobStage === 'active'}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {}}
      >
        <JobTimer onComplete={handleCompleteJob} />
      </Modal>

      {/* Job completion */}
      <Modal
        visible={
          isOnline &&
          jobAccepted &&
          jobStage === 'completed'
        }
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {}}
      >
        <JobCompletionCard
          onDone={handleCancelJob}
          onRatingSubmit={(rating) => {
            console.log('Customer rating:', rating);
          }}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  requestOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
  },

  navigationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
  },

  container: {
    flexGrow: 1,
    paddingBottom: SPACING.xxl,
  },

  // Padded content below the full-width header
  content: {
    padding: SPACING.lg,
  },

  onlineContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -SPACING.lg,
  },

  offlineButton: {
    marginTop: SPACING.lg,
    minHeight: 52,
    width: '100%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  offlineButtonText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  activeTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  activeDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    lineHeight: 21,
  },

  otpModal: {
    flex: 1,
    backgroundColor: '#F7F7F5',
  },
});