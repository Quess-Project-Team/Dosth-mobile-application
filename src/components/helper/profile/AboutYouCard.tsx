import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';
import AppTextInput from '../../common/AppTextInput';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface AboutDetails {
  shortBio: string;
  experience: string;
  serviceArea: string;
}

const INITIAL_DETAILS: AboutDetails = {
  shortBio:
    'I provide reliable home cleaning services with attention to detail and care.',
  experience: '3',
  serviceArea: 'Bhubaneswar',
};

export default function AboutYouCard() {
  const [details, setDetails] = useState(INITIAL_DETAILS);
  const [draftDetails, setDraftDetails] = useState(INITIAL_DETAILS);
  const [isEditing, setIsEditing] = useState(false);

  const isValid =
    draftDetails.shortBio.trim().length > 0 &&
    draftDetails.experience.trim().length > 0 &&
    draftDetails.serviceArea.trim().length > 0 &&
    /^\d+$/.test(draftDetails.experience.trim());

  const handleEdit = () => {
    setDraftDetails({ ...details });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!isValid) return;

    setDetails({
      shortBio: draftDetails.shortBio.trim(),
      experience: draftDetails.experience.trim(),
      serviceArea: draftDetails.serviceArea.trim(),
    });

    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraftDetails({ ...details });
    setIsEditing(false);
  };

  return (
    <AppCard>
      <SectionHeader
        title="About you"
        actionLabel={isEditing ? undefined : 'Edit'}
        onActionPress={handleEdit}
      />

      {isEditing ? (
        <View style={styles.editContainer}>
          {/* Edit Mode Indicator */}
          <View style={styles.editInfo}>
            <Ionicons
              name="create-outline"
              size={17}
              color={COLORS.primary}
            />

            <Text style={styles.editInfoText}>
              Update your profile information
            </Text>
          </View>

          {/* Fields */}
          <View style={styles.fields}>
            <AppTextInput
              label="Short bio"
              value={draftDetails.shortBio}
              onChangeText={(value) =>
                setDraftDetails((prev) => ({
                  ...prev,
                  shortBio: value,
                }))
              }
              placeholder="Tell customers about yourself"
              multiline
              maxLength={250}
              style={styles.bioInput}
            />

            <AppTextInput
              label="Years of experience"
              value={draftDetails.experience}
              onChangeText={(value) =>
                setDraftDetails((prev) => ({
                  ...prev,
                  experience: value.replace(/\D/g, ''),
                }))
              }
              placeholder="Enter years of experience"
              keyboardType="number-pad"
              maxLength={2}
            />

            <AppTextInput
              label="Service area"
              value={draftDetails.serviceArea}
              onChangeText={(value) =>
                setDraftDetails((prev) => ({
                  ...prev,
                  serviceArea: value,
                }))
              }
              placeholder="Enter your service area"
            />
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Pressable
              onPress={handleCancel}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={!isValid}
              style={({ pressed }) => [
                styles.saveButton,
                !isValid && styles.disabledButton,
                pressed && isValid && styles.savePressed,
              ]}
            >
              <Ionicons
                name="checkmark"
                size={17}
                color={COLORS.textInverse}
              />

              <Text style={styles.saveText}>Save changes</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.details}>
          {/* Bio */}
          <View style={styles.bioSection}>
            <View style={styles.detailHeader}>
              <View style={styles.detailIcon}>
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.label}>About me</Text>
            </View>

            <Text style={styles.bioValue}>{details.shortBio}</Text>
          </View>

          {/* Experience & Area */}
          <View style={styles.infoGrid}>
            <View style={styles.infoBox}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="briefcase-outline"
                  size={18}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.infoLabel}>Experience</Text>

              <Text style={styles.infoValue}>
                {details.experience}{' '}
                {details.experience === '1' ? 'year' : 'years'}
              </Text>
            </View>

            <View style={styles.infoBox}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.infoLabel}>Service area</Text>

              <Text
                style={styles.infoValue}
                numberOfLines={2}
              >
                {details.serviceArea}
              </Text>
            </View>
          </View>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  details: {
    gap: SPACING.lg,
  },

  bioSection: {
    gap: SPACING.sm,
  },

  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  detailIcon: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },

  bioValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    lineHeight: 23,
  },

  infoGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  infoBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    minHeight: 112,
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },

  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.xs,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: 20,
  },

  /* Edit Mode */
  editContainer: {
    gap: SPACING.md,
  },

  editInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },

  editInfoText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },

  fields: {
    gap: SPACING.md,
  },

  bioInput: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: SPACING.md,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
  },

  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },

  saveText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  disabledButton: {
    opacity: 0.4,
  },

  pressed: {
    opacity: 0.65,
  },

  savePressed: {
    opacity: 0.85,
  },
});