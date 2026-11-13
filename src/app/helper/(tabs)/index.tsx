import { useEffect, useState } from 'react';
import {
  Alert,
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

export default function HelperHomeScreen() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const [requestVisible, setRequestVisible] = useState(false);
  const [hasShownRequest, setHasShownRequest] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(30);

  const router = useRouter();

  useEffect(() => {
    if (!isOnline) {
      setRequestVisible(false);
      setHasShownRequest(false);
      return;
    }

    if (hasShownRequest) return;

    const timeout = setTimeout(() => {
      setCountdownSeconds(30);
      setRequestVisible(true);
      setHasShownRequest(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [isOnline, hasShownRequest]);

  useEffect(() => {
    if (!requestVisible) return;

    const interval = setInterval(() => {
      setCountdownSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [requestVisible]);

  useEffect(() => {
    if (requestVisible && countdownSeconds <= 0) {
      setRequestVisible(false);
    }
  }, [requestVisible, countdownSeconds]);

  const handleReject = () => {
    setRequestVisible(false);
  };

  const handleAccept = () => {
    setRequestVisible(false);

    Alert.alert(
      'Demo: Job accepted',
      'The mock request has been accepted. Backend assignment integration will be added later.',
    );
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
          <LocationPreview />

          <View style={[styles.content, styles.onlineContent]}>
            <AvailabilityCard
              isOnline={isOnline}
              onToggle={setIsOnline}
            />

            {!requestVisible && <WaitingForJob />}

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
          </View>
        </>
      ) : (
        <View style={styles.content}>
          <HelperHeader name={user?.name} />

          <AvailabilityCard
            isOnline={isOnline}
            onToggle={setIsOnline}
          />

          <TodayStats />

          <HelperStanding />

          <ServicesOffered />
        </View>
      )}
    </ScrollView>

    {isOnline && requestVisible && (
      <View style={styles.requestOverlay}>
        <JobRequestSheet
          countdownSeconds={countdownSeconds}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      </View>
    )}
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
  container: {
    flexGrow: 1,
    paddingBottom: SPACING.xxl,
  },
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
});