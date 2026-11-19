import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../context/authContext';

import ProfileHeader from '../../../components/helper/profile/ProfileHeader';
import AboutYouCard from '../../../components/helper/profile/AboutYouCard';
import SkillsLanguagesCard from '../../../components/helper/profile/SkillsLanguagesCard';
import PreviousWorkCard from '../../../components/helper/profile/PreviousWorkCard';
import ReviewsCard from '../../../components/helper/profile/ReviewsCard';

import AppButton from '../../../components/common/AppButton';

import { COLORS, SPACING, BORDER_RADIUS } from '../../../constants/theme';

export default function HelperProfileScreen() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      Alert.alert('Error', 'Unable to logout. Please try again.');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile heading */}
        <ProfileHeader />

        {/* Personal information */}
        <AboutYouCard />

        {/* Services & communication */}
        <SkillsLanguagesCard />

        {/* Portfolio */}
        <PreviousWorkCard />

        {/* Customer feedback */}
        <ReviewsCard />

        {/* Account actions */}
        <View style={styles.accountSection}>
          <View style={styles.accountDivider} />

          <View style={styles.logoutContainer}>
            <AppButton
              title="Logout"
              variant="outline"
              fullWidth
              onPress={handleLogout}
              style={styles.logoutButton}
            />
          </View>

          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={COLORS.textTertiary}
            />
            <View style={styles.footerText}>
              {/* Footer is intentionally subtle */}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },

  accountSection: {
    marginTop: SPACING.sm,
  },

  accountDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginBottom: SPACING.lg,
  },

  logoutContainer: {
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.lg,
  },

  logoutButton: {
    borderColor: COLORS.error,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.xs,
  },

  footerText: {
    flex: 1,
  },
});