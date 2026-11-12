import { useState } from 'react';
import {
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

export default function HelperHomeScreen() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const router = useRouter();

  return (
    <ScrollView
      style={styles.screen}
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

            <WaitingForJob />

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
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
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