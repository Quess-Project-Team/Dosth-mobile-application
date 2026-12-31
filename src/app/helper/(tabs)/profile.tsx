import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';

import { useAuth } from '../../../context/authContext';
import { API_BASE_URL } from '../../../services/api';
import { helperService } from '../../../services/helperService';
import { tokenStorage } from '../../../services/tokenStorage';
import type { HelperProfile, HelperSelfReview } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';

import EditCategoriesModal from '../../../components/helper/categories/EditCategoriesModal';
import ReviewsCard from '../../../components/helper/profile/ReviewsCard';
import EditNicknameModal from '../../../components/helper/profile/EditNicknameModal';
import AppCard from '../../../components/helper/HelperCard';
import AppButton from '../../../components/helper/HelperButton';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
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
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarHeaders, setAvatarHeaders] = useState<Record<string, string> | undefined>();

  const [isEditingCategories, setIsEditingCategories] = useState(false);
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  // Lets a newer load or a save discard an older, slower profile response.
  const profileRequestIdRef = useRef(0);

  const loadProfile = useCallback(() => {
    const requestId = ++profileRequestIdRef.current;
    return Promise.all([
      helperService.getProfile(),
      helperService.getReviews(0, 20).catch(() => ({ content: [] as HelperSelfReview[] })),
    ])
      .then(([prof, revPage]) => {
        if (requestId !== profileRequestIdRef.current) return;
        setErrorMessage('');
        setProfile(prof);
        setReviews(revPage.content);
      })
      .catch((error) => {
        if (requestId === profileRequestIdRef.current) {
          setErrorMessage(parseApiError(error).userMessage);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  // Load the existing profile picture for display only. No edit/upload/delete actions are exposed.
  useEffect(() => {
    let isActive = true;
    let objectUrl: string | null = null;

    const loadProfilePicture = async () => {
      if (!profile?.has_profile_picture || profile?.profile_picture_version == null) {
        setAvatarUri(null);
        setAvatarHeaders(undefined);
        return;
      }

      if (Platform.OS === 'web') {
        try {
          const blob = await helperService.getProfilePictureBlob();
          if (!isActive) return;
          objectUrl = URL.createObjectURL(blob);
          setAvatarUri(objectUrl);
          setAvatarHeaders(undefined);
        } catch {
          if (isActive) setAvatarUri(null);
        }
        return;
      }

      const token = await tokenStorage.getAccessToken();
      if (!isActive) return;
      setAvatarUri(
        `${API_BASE_URL.replace(/\/$/, '')}/helpers/me/profile-picture?v=${profile.profile_picture_version}`,
      );
      setAvatarHeaders(token ? { Authorization: `Bearer ${token}` } : undefined);
    };

    void loadProfilePicture();
    return () => {
      isActive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profile?.has_profile_picture, profile?.profile_picture_version]);

  const handleTermsPress = () => {
    router.push({ pathname: '/legal', params: { audience: 'helper', type: 'terms' } });
  };

  const handlePrivacyPress = () => {
    router.push({ pathname: '/legal', params: { audience: 'helper', type: 'privacy' } });
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      platformAlert.error('Error', 'Unable to logout. Please try again.');
    }
  };

  const displayName = profile?.full_name || user?.name || '—';

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Read-only profile identity: name and picture cannot be edited here. */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarFrame}>
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri, headers: avatarHeaders }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person-outline" size={38} color={COLORS.textTertiary} />
            )}
          </View>
          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.profileStatus}>
            {profile?.approval_status || user?.approvalStatus || 'Helper account'}
          </Text>
          <Text style={styles.profilePhone}>{profile?.phone || user?.phoneNumber || ''}</Text>
        </View>

        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateText}>Loading profile...</Text>
          </View>
        ) : errorMessage && !profile ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <Pressable
              onPress={() => {
                setIsLoading(true);
                setErrorMessage('');
                void loadProfile();
              }}
              style={styles.retryBtn}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <AppCard>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Account & Status</Text>
              </View>
              <InfoRow label="Display name" value={displayName} />
              <InfoRow label="KYC status" value={profile?.kyc_status || '—'} />
              <InfoRow
                label="Acceptance rate"
                value={profile?.acceptance_rate != null ? `${profile.acceptance_rate}%` : '—'}
              />
              <InfoRow label="Account status" value={profile?.account_status || 'ACTIVE'} />
            </AppCard>

            <AppCard>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Nickname</Text>
                <Pressable
                  onPress={() => setIsEditingNickname(true)}
                  accessibilityRole="button"
                  accessibilityLabel={profile?.nickname ? 'Edit nickname' : 'Add nickname'}
                  hitSlop={12}
                >
                  <Text style={styles.retryText}>
                    {profile?.nickname ? 'Edit' : 'Add nickname'}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.nicknameValue}>
                {profile?.nickname?.trim()}
              </Text>
            </AppCard>

            <AppCard>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Active Categories</Text>
                {profile?.approval_status === 'APPROVED' ? (
                  <Pressable
                    onPress={() => setIsEditingCategories(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Edit categories"
                    hitSlop={12}
                  >
                    <Text style={styles.retryText}>Edit</Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.chipsRow}>
                {(profile?.categories || []).length > 0 ? (
                  profile?.categories.map((cat) => (
                    <View key={cat.id} style={styles.chip}>
                      <Text style={styles.chipText}>{cat.name}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.stateText}>No categories assigned.</Text>
                )}
              </View>
            </AppCard>

            <ReviewsCard
              ratingAverage={profile?.rating_average}
              ratingCount={profile?.rating_count}
              backendReviews={reviews}
            />
          </>
        )}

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

          <View style={styles.legalLinksContainer}>
            <Pressable onPress={handleTermsPress} accessibilityRole="link" accessibilityLabel="Terms and Conditions">
              <Text style={styles.legalLink}>Terms and Conditions</Text>
            </Pressable>
            <Text style={styles.legalSeparator}>•</Text>
            <Pressable onPress={handlePrivacyPress} accessibilityRole="link" accessibilityLabel="Privacy Policy">
              <Text style={styles.legalLink}>Privacy Policy</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.textTertiary} />
            <Text style={styles.footerText}>MyDosth</Text>
          </View>
        </View>
      </ScrollView>

      {isEditingCategories ? (
        <EditCategoriesModal
          onClose={() => setIsEditingCategories(false)}
          onSaved={(updated) => {
            profileRequestIdRef.current += 1;
            setProfile(updated);
          }}
        />
      ) : null}
      {isEditingNickname && profile ? (
        <EditNicknameModal
          currentNickname={profile.nickname}
          onClose={() => setIsEditingNickname(false)}
          onSaved={(updated) => {
            profileRequestIdRef.current += 1;
            setProfile(updated);
          }}
        />
      ) : null}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatarFrame: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: '100%',
    height: '100%'
  },
  profileName: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold
  },
  profileStatus: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs
  },
  profilePhone: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs
    
  },
  centerBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center', gap: SPACING.sm
    
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm
    
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center'
    
  },
  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold
    
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm
  },
  cardTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text

  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: SPACING.md
  },
  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm
  },
  infoValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    flexShrink: 1,
    textAlign: 'right'
  },
  nicknameValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm
  },
  chip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full
  },
  chipText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold
  },
  accountSection: {
    marginTop: SPACING.sm
  },
  accountDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginBottom: SPACING.lg
  },
  logoutContainer: {
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.lg
  },
  logoutButton: {
    borderColor: COLORS.error
  },
  legalLinksContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.sm
  },
  legalLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold
  },
  legalSeparator: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: SPACING.xs
  },
  footerText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium
  },
});