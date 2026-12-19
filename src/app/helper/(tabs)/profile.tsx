import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../../context/authContext';
import { helperService } from '../../../services/helperService';
import type { HelperProfile, HelperSelfReview } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';

import ProfileHeader from '../../../components/helper/profile/ProfileHeader';
import ReviewsCard from '../../../components/helper/profile/ReviewsCard';
import AppCard from '../../../components/common/AppCard';
import AppButton from '../../../components/common/AppButton';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../../constants/theme';

export default function HelperProfileScreen() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState<HelperProfile | null>(null);
  const [reviews, setReviews] = useState<HelperSelfReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const [prof, revPage] = await Promise.all([
        helperService.getProfile(),
        helperService
          .getReviews(0, 20)
          .catch(() => ({ content: [] as HelperSelfReview[] })),
      ]);

      setProfile(prof);
      setDraftName(prof.full_name);
      setReviews(revPage.content);
    } catch (error) {
      setErrorMessage(parseApiError(error).userMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  // Navigate to Helper Terms and Conditions
  const handleTermsPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'helper',
        type: 'terms',
      },
    });
  };

  // Navigate to Helper Privacy Policy
  const handlePrivacyPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'helper',
        type: 'privacy',
      },
    });
  };

  const handleSaveName = async () => {
    if (isSavingName) return;

    const trimmed = draftName.trim();

    if (!trimmed) {
      platformAlert.show('Invalid Name', 'Display name cannot be empty.');
      return;
    }

    setIsSavingName(true);

    try {
      const updated = await helperService.updateProfile(trimmed);
      setProfile(updated);
      setIsEditingName(false);
    } catch (error) {
      platformAlert.show(
        'Update Failed',
        parseApiError(error).userMessage
      );
    } finally {
      setIsSavingName(false);
    }
  };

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
        <ProfileHeader
          name={profile?.full_name || user?.name}
          approvalStatus={profile?.approval_status || user?.approvalStatus}
          phone={profile?.phone || user?.phoneNumber}
        />

        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateText}>Loading profile...</Text>
          </View>
        ) : errorMessage && !profile ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>

            <Pressable
              onPress={() => void loadProfile()}
              style={styles.retryBtn}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Account & Status */}
            <AppCard>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Account & Status</Text>

                {!isEditingName && (
                  <Pressable onPress={() => setIsEditingName(true)}>
                    <Text style={styles.editLink}>Edit name</Text>
                  </Pressable>
                )}
              </View>

              {isEditingName ? (
                <View style={styles.editBox}>
                  <TextInput
                    style={styles.input}
                    value={draftName}
                    onChangeText={setDraftName}
                    placeholder="Display name"
                    maxLength={150}
                  />

                  <View style={styles.editActions}>
                    <Pressable onPress={() => setIsEditingName(false)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>

                    <Pressable
                      style={styles.saveBtn}
                      onPress={() => void handleSaveName()}
                      disabled={isSavingName}
                    >
                      <Text style={styles.saveText}>
                        {isSavingName ? 'Saving...' : 'Save'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Display name</Text>
                <Text style={styles.infoValue}>
                  {profile?.full_name || user?.name}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>KYC status</Text>
                <Text style={styles.infoValue}>
                  {profile?.kyc_status || '—'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Acceptance rate</Text>
                <Text style={styles.infoValue}>
                  {profile?.acceptance_rate != null
                    ? `${profile.acceptance_rate}%`
                    : '—'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Account status</Text>
                <Text style={styles.infoValue}>
                  {profile?.account_status || 'ACTIVE'}
                </Text>
              </View>
            </AppCard>

            {/* Active Categories */}
            <AppCard>
              <Text style={styles.cardTitle}>Active Categories</Text>

              <View style={styles.chipsRow}>
                {(profile?.categories || []).length > 0 ? (
                  profile?.categories.map((cat) => (
                    <View key={cat.id} style={styles.chip}>
                      <Text style={styles.chipText}>{cat.name}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.stateText}>
                    No categories assigned.
                  </Text>
                )}
              </View>
            </AppCard>

            {/* Reviews */}
            <ReviewsCard
              ratingAverage={profile?.rating_average}
              ratingCount={profile?.rating_count}
              backendReviews={reviews}
            />
          </>
        )}

        {/* Account Section */}
        <View style={styles.accountSection}>
          <View style={styles.accountDivider} />

          {/* Logout */}
          <View style={styles.logoutContainer}>
            <AppButton
              title="Logout"
              variant="outline"
              fullWidth
              onPress={handleLogout}
              style={styles.logoutButton}
            />
          </View>

          {/* Legal Links */}
          <View style={styles.legalLinksContainer}>
            <Pressable
              onPress={handleTermsPress}
              accessibilityRole="link"
              accessibilityLabel="Terms and Conditions"
            >
              <Text style={styles.legalLink}>
                Terms and Conditions
              </Text>
            </Pressable>

            <Text style={styles.legalSeparator}>•</Text>

            <Pressable
              onPress={handlePrivacyPress}
              accessibilityRole="link"
              accessibilityLabel="Privacy Policy"
            >
              <Text style={styles.legalLink}>
                Privacy Policy
              </Text>
            </Pressable>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={COLORS.textTertiary}
            />
            <Text style={styles.footerText}>MyDosth</Text>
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

  centerBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },

  stateText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
  },

  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },

  retryText: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold,
  },

  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },

  cardTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  editLink: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
    fontSize: FONT_SIZE.xs,
  },

  editBox: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    color: COLORS.text,
  },

  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.medium,
  },

  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },

  saveText: {
    color: COLORS.white,
    fontWeight: FONT_WEIGHT.semibold,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },

  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },

  chip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
  },

  chipText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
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

  // Legal Links
  legalLinksContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },

  legalLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  legalSeparator: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },

  footerText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
});