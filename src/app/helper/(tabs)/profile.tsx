import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../../context/authContext';
import { API_BASE_URL } from '../../../services/api';
import { helperService } from '../../../services/helperService';
import { tokenStorage } from '../../../services/tokenStorage';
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
import AppDialogHost from '../../../components/common/AppDialogHost';

export default function HelperProfileScreen() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState<HelperProfile | null>(null);
  const [reviews, setReviews] = useState<HelperSelfReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarHeaders, setAvatarHeaders] = useState<Record<string, string> | undefined>(undefined);
  const [isUpdatingPicture, setIsUpdatingPicture] = useState(false);
  const [pictureModalVisible, setPictureModalVisible] = useState(false);

  useEffect(() => {
    let isActive = true;
    let objectUrl: string | null = null;

    const loadProfilePicture = async () => {
      if (!profile?.has_profile_picture || !profile?.profile_picture_version) {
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
          if (isActive) {
            setAvatarUri(null);
          }
        }
        return;
      }

      const token = await tokenStorage.getAccessToken();
      if (!isActive) return;
      const uri = `${API_BASE_URL.replace(/\/$/, '')}/helpers/me/profile-picture?v=${profile.profile_picture_version}`;
      setAvatarUri(uri);
      setAvatarHeaders(token ? { Authorization: `Bearer ${token}` } : undefined);
    };

    void loadProfilePicture();

    return () => {
      isActive = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [profile?.has_profile_picture, profile?.profile_picture_version]);

  const handlePickProfilePicture = async (source: 'camera' | 'gallery') => {
    if (isUpdatingPicture) return;
    setPictureModalVisible(false);

    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          platformAlert.warning('Permission Required', 'Camera permission is required to take a photo.');
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          platformAlert.warning('Permission Required', 'Gallery permission is required to choose a photo.');
          return;
        }
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.9,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.9,
            });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const mimeType = asset.mimeType || (asset.uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
      if (mimeType !== 'image/png' && mimeType !== 'image/jpeg') {
        platformAlert.warning('Unsupported Format', 'Please select a PNG or JPEG image.');
        return;
      }

      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        platformAlert.warning('File Too Large', 'Profile picture must be 5 MB or smaller.');
        return;
      }

      if ((asset.width && asset.width > 4096) || (asset.height && asset.height > 4096)) {
        platformAlert.warning('Image Too Large', 'Maximum allowed dimensions are 4096 x 4096 pixels.');
        return;
      }

      setIsUpdatingPicture(true);
      const uploaded = await helperService.uploadProfilePicture({
        uri: asset.uri,
        name: `profile-picture.${mimeType === 'image/png' ? 'png' : 'jpg'}`,
        mimeType,
      });

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              has_profile_picture: uploaded.hasProfilePicture,
              profile_picture_version: uploaded.profilePictureVersion,
            }
          : prev
      );
    } catch (error) {
      platformAlert.error('Upload Failed', parseApiError(error).userMessage);
    } finally {
      setIsUpdatingPicture(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    if (isUpdatingPicture) return;
    setPictureModalVisible(false);
    setIsUpdatingPicture(true);
    try {
      await helperService.deleteProfilePicture();
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              has_profile_picture: false,
              profile_picture_version: null,
            }
          : prev
      );
    } catch (error) {
      platformAlert.error('Remove Failed', parseApiError(error).userMessage);
    } finally {
      setIsUpdatingPicture(false);
    }
  };

  const loadProfile = useCallback(() => {
    return Promise.all([
      helperService.getProfile(),
      helperService
        .getReviews(0, 20)
        .catch(() => ({ content: [] as HelperSelfReview[] })),
    ])
      .then(([prof, revPage]) => {
        setErrorMessage('');
        setProfile(prof);
        setDraftName(prof.full_name);
        setReviews(revPage.content);
      })
      .catch((error) => {
        setErrorMessage(parseApiError(error).userMessage);
      })
      .finally(() => {
        setIsLoading(false);
      });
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
      platformAlert.warning('Invalid Name', 'Display name cannot be empty.');
      return;
    }

    setIsSavingName(true);

    try {
      const updated = await helperService.updateProfile(trimmed);
      setProfile(updated);
      setIsEditingName(false);
    } catch (error) {
      platformAlert.error(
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
      platformAlert.error('Error', 'Unable to logout. Please try again.');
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
          avatarUri={avatarUri}
          avatarHeaders={avatarHeaders}
          isUpdatingAvatar={isUpdatingPicture}
          onAvatarPress={() => setPictureModalVisible(true)}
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

      <Modal
        visible={pictureModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPictureModalVisible(false)}
      >
        <Pressable
          style={pictureModalStyles.backdrop}
          onPress={() => setPictureModalVisible(false)}
        >
          <View style={pictureModalStyles.sheet}>
            <Text style={pictureModalStyles.title}>Profile Picture</Text>
            <Pressable
              style={pictureModalStyles.option}
              onPress={() => void handlePickProfilePicture('camera')}
            >
              <Text style={pictureModalStyles.optionText}>Take Photo</Text>
            </Pressable>
            <Pressable
              style={pictureModalStyles.option}
              onPress={() => void handlePickProfilePicture('gallery')}
            >
              <Text style={pictureModalStyles.optionText}>Choose from Gallery</Text>
            </Pressable>
            {profile?.has_profile_picture ? (
              <Pressable
                style={pictureModalStyles.option}
                onPress={() => void handleRemoveProfilePicture()}
              >
                <Text style={[pictureModalStyles.optionText, pictureModalStyles.destructiveText]}>
                  Remove Photo
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[pictureModalStyles.option, pictureModalStyles.cancelOption]}
              onPress={() => setPictureModalVisible(false)}
            >
              <Text style={pictureModalStyles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </Pressable>
        <AppDialogHost />
      </Modal>
    </View>
  );
}

const pictureModalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  option: {
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
  },
  destructiveText: {
    color: COLORS.error,
  },
  cancelOption: {
    borderBottomWidth: 0,
    marginTop: SPACING.xs,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});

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