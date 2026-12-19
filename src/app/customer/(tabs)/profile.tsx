import React, { useCallback, useEffect, useState } from 'react';
import { styles } from '../../../styles/customer/customerProfile.styles';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAuth } from '../../../context/authContext';
import { customerProfileService } from '../../../services/customerProfileService';
import type { CustomerProfile } from '../../../types/customer';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../constants/theme';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadProfile = useCallback(async () => {
    setIsLoadingProfile(true);

    try {
      const data = await customerProfileService.getProfile();
      setProfile(data);
      setDraftName(data.fullName || user?.name || '');
    } catch {
      // Fallback to authenticated authContext user summary
      setDraftName(user?.name || '');
    } finally {
      setIsLoadingProfile(false);
    }
  }, [user?.name]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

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
      platformAlert.show(
        'Invalid Name',
        'Name can contain only letters, spaces, hyphens, and apostrophes. Numbers and special characters are not allowed.'
      );
      return;
    }

    setIsSavingName(true);

    try {
      const updated = await customerProfileService.updateProfile({
        fullName: normalized,
      });

      setProfile(updated);
      setDraftName(updated.fullName || normalized);
      setIsEditingName(false);
    } catch (error) {
      const parsed = parseApiError(error);
      const fieldMsg =
        parsed.fieldErrors.fullName || parsed.fieldErrors.name;

      if (fieldMsg) {
        setNameError(fieldMsg);
      } else {
        platformAlert.show('Update Failed', parsed.userMessage);
      }
    } finally {
      setIsSavingName(false);
    }
  };

  const performLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await logout();
    } catch {
      platformAlert.show('Error', 'Unable to log out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogout = () => {
    if (isLoggingOut) return;

    platformAlert.confirm(
      'Log out?',
      'Are you sure you want to log out of your account?',
      () => {
        void performLogout();
      }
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
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={32} color="#6D4DB3" />
          </View>

          {isLoadingProfile ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.customerName}>{customerName}</Text>
              <Text style={styles.customerPhone}>{phoneNumber}</Text>
            </>
          )}
        </View>

        {/* Account Details Header */}
        <View style={localStyles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account details</Text>

          {!isEditingName && (
            <Pressable
              onPress={() => {
                setNameError(null);
                setIsEditingName(true);
              }}
            >
              <Text style={localStyles.editLink}>Edit name</Text>
            </Pressable>
          )}
        </View>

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
              <Ionicons name="person-outline" size={20} color="#6D4DB3" />
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Full name</Text>
              <Text style={styles.detailValue}>{customerName}</Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="call-outline" size={20} color="#6D4DB3" />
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
                  <Ionicons name="mail-outline" size={20} color="#6D4DB3" />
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
                color="#6D4DB3"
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
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },

  saveText: {
    color: COLORS.white,
    fontWeight: '600',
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
    fontSize: 13,
    fontWeight: '600',
  },

  legalSeparator: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  versionText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
});