import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { useAuth } from '../../../context/authContext';

import ProfileHeader from '../../../components/helper/profile/ProfileHeader';
import AboutYouCard from '../../../components/helper/profile/AboutYouCard';
import SkillsLanguagesCard from '../../../components/helper/profile/SkillsLanguagesCard';
import PreviousWorkCard from '../../../components/helper/profile/PreviousWorkCard';
import ReviewsCard from '../../../components/helper/profile/ReviewsCard';

import AppButton from '../../../components/common/AppButton';

import { COLORS, SPACING } from '../../../constants/theme';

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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileHeader />

      <AboutYouCard />

      <SkillsLanguagesCard />

      <PreviousWorkCard />

      <ReviewsCard />

      <View style={styles.logoutButton}>
        <AppButton
          title="Logout"
          variant="outline"
          fullWidth
          onPress={handleLogout}
          style={styles.logoutButtonStyle}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },

  logoutButton: {
    marginTop: SPACING.sm,
  },

  logoutButtonStyle: {
    borderColor: COLORS.error,
  },
});