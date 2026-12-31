import React, { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { styles } from '../../../styles/customer/customerProfile.styles';
import { useAuth } from '../../../context/authContext';
import {
  customerProfileService,
  type ProfilePictureFile,
} from '../../../services/customerProfileService';
import { API_BASE_URL } from '../../../services/api';
import { tokenStorage } from '../../../services/tokenStorage';

import type { CustomerProfile } from '../../../types/customer';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../constants/theme';
import AppDialogHost from '../../../components/common/AppDialogHost';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [profilePictureUri, setProfilePictureUri] = useState<string | null>(null);
  const [profilePictureToken, setProfilePictureToken] = useState<string | null>(null);
  const [isPictureMenuVisible, setIsPictureMenuVisible] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);

  // Load customer profile
  const userName = user?.name;

  useEffect(() => {
    let isActive = true;

    const fetchProfile = async () => {
      try {
        const data = await customerProfileService.getProfile();

        if (isActive) {
          setProfile(data);
          setDraftName(data.fullName || userName || '');
        }
      } catch {
        if (isActive) {
          setDraftName(userName || '');
        }
      } finally {
        if (isActive) {
          setIsLoadingProfile(false);
        }
      }
    };

    void fetchProfile();

    return () => {
      isActive = false;
    };
  }, [userName]);

  // Load customer profile picture
  useEffect(() => {
    let isActive = true;
    let objectUrl: string | null = null;

    const loadProfilePicture = async () => {
      if (
        !profile?.hasProfilePicture ||
        profile.profilePictureVersion == null
      ) {
        if (isActive) {
          setProfilePictureUri(null);
          setProfilePictureToken(null);
        }
        return;
      }

      try {
        if (Platform.OS === 'web') {
          const blob =
            await customerProfileService.getProfilePictureBlob();

          objectUrl = URL.createObjectURL(blob);

          if (isActive) {
            setProfilePictureUri(objectUrl);
          }
        } else {
          const token = await tokenStorage.getAccessToken();

          const pictureUrl =
            `${API_BASE_URL.replace(/\/$/, '')}/customers/me/profile-picture?v=${profile.profilePictureVersion}`;

          if (isActive) {
            setProfilePictureToken(token);
            setProfilePictureUri(pictureUrl);
          }
        }
      } catch {
        if (isActive) {
          setProfilePictureUri(null);
        }
      }
    };

    void loadProfilePicture();

    return () => {
      isActive = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [profile?.hasProfilePicture, profile?.profilePictureVersion]);

  const MAX_PROFILE_PICTURE_SIZE = 5 * 1024 * 1024;
  const MAX_PROFILE_PICTURE_DIMENSION = 4096;

  const handleSelectProfilePicture = async (
    source: 'camera' | 'gallery'
  ) => {
    try {
      setIsPictureMenuVisible(false);

      if (source === 'camera') {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          platformAlert.warning(
            'Camera Permission',
            'Please allow camera access to take a profile picture.'
          );
          return;
        }
      } else {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          platformAlert.warning(
            'Gallery Permission',
            'Please allow photo library access to choose a profile picture.'
          );
          return;
        }
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
          : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      const mimeType = asset.mimeType || 'image/jpeg';
      const fileSize = asset.fileSize ?? asset.file?.size;

      if (!['image/jpeg', 'image/png'].includes(mimeType)) {
        platformAlert.warning(
          'Invalid Image',
          'Please select a JPG or PNG image.'
        );
        return;
      }

      if (fileSize != null && fileSize > MAX_PROFILE_PICTURE_SIZE) {
        platformAlert.warning(
          'Image Too Large',
          'Please select an image smaller than 5 MB.'
        );
        return;
      }

      if (
        asset.width > MAX_PROFILE_PICTURE_DIMENSION ||
        asset.height > MAX_PROFILE_PICTURE_DIMENSION
      ) {
        platformAlert.warning(
          'Image Dimensions',
          'Image dimensions must not exceed 4096 × 4096 pixels.'
        );
        return;
      }

      const uploadFile: ProfilePictureFile = {
        uri: asset.uri,
        name:
          asset.fileName ||
          `profile-picture.${mimeType === 'image/png' ? 'png' : 'jpg'}`,
        mimeType,
        file: asset.file ?? null,
      };

      setIsUploadingPicture(true);

      const response =
        await customerProfileService.uploadProfilePicture(uploadFile);

      setProfile((current) =>
        current
          ? {
            ...current,
            hasProfilePicture: response.hasProfilePicture,
            profilePictureVersion: response.profilePictureVersion,
          }
          : current
      );

      platformAlert.success(
        'Success',
        'Your profile picture has been uploaded successfully.'
      );
    } catch (error) {
      const parsed = parseApiError(error);
      platformAlert.error('Upload Failed', parsed.userMessage);
    } finally {
      setIsUploadingPicture(false);
    }
  };

  const handleRemoveProfilePicture = () => {
    setIsPictureMenuVisible(false);

    platformAlert.confirm(
      'Remove Profile Picture?',
      'Are you sure you want to remove your profile picture?',
      () => {
        void performRemoveProfilePicture();
      },
      { confirmLabel: 'Remove' }
    );
  };

  const performRemoveProfilePicture = async () => {
    try {
      setIsUploadingPicture(true);

      await customerProfileService.deleteProfilePicture();

      setProfile((current) =>
        current
          ? {
            ...current,
            hasProfilePicture: false,
            profilePictureVersion: null,
          }
          : current
      );

      setProfilePictureUri(null);
      setProfilePictureToken(null);

      platformAlert.success(
        'Success',
        'Your profile picture has been removed.'
      );
    } catch (error) {
      const parsed = parseApiError(error);
      platformAlert.error('Removal Failed', parsed.userMessage);
    } finally {
      setIsUploadingPicture(false);
    }
  };
  // Navigate to Customer Terms and Conditions
  const handleTermsPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'customer',
        type: 'terms',
      },
    });
  };

  // Navigate to Customer Privacy Policy
  const handlePrivacyPress = () => {
    router.push({
      pathname: '/legal',
      params: {
        audience: 'customer',
        type: 'privacy',
      },
    });
  };

  // Save customer name
  const handleSaveName = async () => {
    if (isSavingName) return;

    setNameError(null);

    const normalized = draftName.trim().replace(/\s+/g, ' ');

    if (!normalized) {
      setNameError('Full name is required.');
      return;
    }

    if (
      normalized.length < 2 ||
      normalized.length > 150 ||
      !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(normalized)
    ) {
      setNameError('Full name must contain alphabets only.');
      return;
    }

    if (!/^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u.test(normalized)) {
      platformAlert.warning(
        'Invalid Name',
        'Name can contain only letters, spaces, hyphens, and apostrophes. Numbers and special characters are not allowed.'
      );
      return;
    }

    setIsSavingName(true);
    // Show the new name right away; put the old one back if the server refuses.
    const previousProfile = profile;
    setProfile((current) => (current ? { ...current, fullName: normalized } : current));
    setIsEditingName(false);

    try {
      const updated = await customerProfileService.updateProfile({
        fullName: normalized,
      });

      setProfile(updated);
      setDraftName(updated.fullName || normalized);
      setIsEditingName(false);
    } catch (error) {
      setProfile(previousProfile);
      setIsEditingName(true);
      const parsed = parseApiError(error);
      const fieldMsg =
        parsed.fieldErrors.fullName || parsed.fieldErrors.name;

      if (fieldMsg) {
        setNameError(fieldMsg);
      } else {
        platformAlert.error('Update Failed', parsed.userMessage);
      }
    } finally {
      setIsSavingName(false);
    }
  };

  // Perform logout
  const performLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await logout();
    } catch {
      platformAlert.error('Error', 'Unable to log out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Confirm logout
  const handleLogout = () => {
    if (isLoggingOut) return;

    platformAlert.confirm(
      'Log out?',
      'Are you sure you want to log out of your account?',
      () => {
        void performLogout();
      },
      { confirmLabel: 'Log out' }
    );
  };

  const customerName =
    profile?.fullName?.trim() || user?.name?.trim() || 'MyDosth Customer';

  const phoneNumber =
    profile?.phone || user?.phoneNumber || 'Not available';

  const emailAddress = profile?.email || user?.email;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>Profile</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Pressable
            style={localStyles.avatarWrapper}
            onPress={() => setIsPictureMenuVisible(true)}
            disabled={isUploadingPicture}
            accessibilityRole="button"
            accessibilityLabel="Change profile picture"
          >
            <View style={styles.avatar}>
              {profilePictureUri ? (
                <Image
                  source={
                    Platform.OS === 'web'
                      ? { uri: profilePictureUri }
                      : {
                        uri: profilePictureUri,
                        headers: profilePictureToken
                          ? {
                            Authorization: `Bearer ${profilePictureToken}`,
                          }
                          : {},
                      }
                  }
                  style={localStyles.profileImage}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons
                  name="person-outline"
                  size={32}
                  color="#151629"
                />
              )}
            </View>

            <View style={localStyles.cameraBadge}>
              {isUploadingPicture ? (
                <ActivityIndicator size="small" color="#151629" />
              ) : (
                <Ionicons name="camera" size={16} color="#151629" />
              )}
            </View>
          </Pressable>

          {isLoadingProfile ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.customerName}>{customerName}</Text>
              <Text style={styles.customerPhone}>{phoneNumber}</Text>
            </>
          )}
        </View>

        {/* Profile Picture Action Menu */}
        <Modal
          visible={isPictureMenuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsPictureMenuVisible(false)}
        >
          <Pressable
            style={localStyles.modalOverlay}
            onPress={() => setIsPictureMenuVisible(false)}
          >
            <Pressable
              style={localStyles.pictureMenu}
              onPress={(event) => event.stopPropagation()}
            >
              <Text style={localStyles.pictureMenuTitle}>
                Profile Picture
              </Text>

              <Pressable
                style={localStyles.pictureMenuOption}
                onPress={() => void handleSelectProfilePicture('camera')}
              >
                <Ionicons
                  name="camera-outline"
                  size={22}
                  color={COLORS.primary}
                />
                <Text style={localStyles.pictureMenuText}>
                  Take photo
                </Text>
              </Pressable>

              <Pressable
                style={localStyles.pictureMenuOption}
                onPress={() => void handleSelectProfilePicture('gallery')}
              >
                <Ionicons
                  name="images-outline"
                  size={22}
                  color={COLORS.primary}
                />
                <Text style={localStyles.pictureMenuText}>
                  Choose from gallery
                </Text>
              </Pressable>

              {profile?.hasProfilePicture && (
                <Pressable
                  style={localStyles.pictureMenuOption}
                  onPress={handleRemoveProfilePicture}
                >
                  <Ionicons
                    name="trash-outline"
                    size={22}
                    color={COLORS.error}
                  />
                  <Text
                    style={[
                      localStyles.pictureMenuText,
                      { color: COLORS.error },
                    ]}
                  >
                    Remove photo
                  </Text>
                </Pressable>
              )}

              <Pressable
                style={localStyles.pictureMenuCancel}
                onPress={() => setIsPictureMenuVisible(false)}
              >
                <Text style={localStyles.pictureMenuCancelText}>
                  Cancel
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
          <AppDialogHost />
        </Modal>

        {/* Edit Name */}
        {isEditingName && (
          <View style={localStyles.editBox}>
            <TextInput
              style={[
                localStyles.editInput,
                nameError ? localStyles.editInputError : null,
              ]}
              value={draftName}
              onChangeText={(value) => {
                setDraftName(value);
                if (nameError) setNameError(null);
              }}
              placeholder="Enter full name"
              maxLength={150}
            />

            {nameError && (
              <Text style={localStyles.errorText}>{nameError}</Text>
            )}

            <View style={localStyles.editActions}>
              <Pressable
                onPress={() => {
                  setNameError(null);
                  setIsEditingName(false);
                }}
              >
                <Text style={localStyles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={localStyles.saveBtn}
                onPress={() => void handleSaveName()}
                disabled={isSavingName}
              >
                <Text style={localStyles.saveText}>
                  {isSavingName ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Profile Details */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="person-outline" size={20} color="#151629" />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Full name</Text>
              <Text style={styles.detailValue}>{customerName}</Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="call-outline" size={20} color="#151629" />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Mobile number</Text>
              <Text style={styles.detailValue}>{phoneNumber}</Text>
            </View>
          </View>

          {emailAddress ? (
            <>
              <View style={styles.rowDivider} />

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="mail-outline" size={20} color="#151629" />
                </View>

                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Email</Text>
                  <Text style={styles.detailValue}>{emailAddress}</Text>
                </View>
              </View>
            </>
          ) : null}

          <View style={styles.rowDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color="#151629"
              />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Account type</Text>
              <Text style={styles.detailValue}>Customer</Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <Pressable
          style={[
            styles.logoutButton,
            isLoggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: isLoggingOut }}
        >
          {isLoggingOut ? (
            <ActivityIndicator color={COLORS.error} />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={20}
                color={COLORS.error}
              />
              <Text style={styles.logoutText}>Log out</Text>
            </>
          )}
        </Pressable>

        {/* Legal Links */}
        <View style={localStyles.legalLinksContainer}>
          <Pressable
            onPress={handleTermsPress}
            accessibilityRole="link"
            accessibilityLabel="Terms and Conditions"
          >
            <Text style={localStyles.legalLink}>
              Terms and Conditions
            </Text>
          </Pressable>

          <Text style={localStyles.legalSeparator}>•</Text>

          <Pressable
            onPress={handlePrivacyPress}
            accessibilityRole="link"
            accessibilityLabel="Privacy Policy"
          >
            <Text style={localStyles.legalLink}>
              Privacy Policy
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
    avatarWrapper: {
    position: 'relative',
    alignSelf: 'center',
  },

  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  pictureMenu: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    gap: SPACING.md,
  },

  pictureMenuTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },

  pictureMenuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  pictureMenuText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '500',
  },

  pictureMenuCancel: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  pictureMenuCancelText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  editLink: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },

  editBox: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  editInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    color: COLORS.text,
  },

  editInputError: {
    borderColor: '#DC2626',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
  },

  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  saveBtn: {
    backgroundColor: '#FFC619',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },

  saveText: {
    color: '#151629',
    fontWeight: '600',
  },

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
    color: '#151629',
    fontSize: 13,
    fontWeight: '600',
  },

  legalSeparator: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
});
