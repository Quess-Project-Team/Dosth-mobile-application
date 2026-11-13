import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppCard from '../../common/AppCard';
import AppTextInput from '../../common/AppTextInput';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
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

  const handleEdit = () => {
    setDraftDetails({ ...details });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (
      !draftDetails.shortBio.trim() ||
      !draftDetails.experience.trim() ||
      !draftDetails.serviceArea.trim() ||
      !/^\d+$/.test(draftDetails.experience.trim())
    ) {
      return;
    }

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
                experience: value,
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

          <View style={styles.actions}>
            <Pressable
              onPress={handleCancel}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={
                !draftDetails.shortBio.trim() ||
                !draftDetails.experience.trim() ||
                !draftDetails.serviceArea.trim() ||
                !/^\d+$/.test(draftDetails.experience.trim())
              }
              style={[
                styles.saveButton,
                (!draftDetails.shortBio.trim() ||
                  !draftDetails.experience.trim() ||
                  !draftDetails.serviceArea.trim() ||
                  !/^\d+$/.test(draftDetails.experience.trim())) &&
                  styles.disabledButton,
              ]}
            >
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.details}>
          <View>
            <Text style={styles.label}>Short bio</Text>
            <Text style={styles.value}>{details.shortBio}</Text>
          </View>

          <View>
            <Text style={styles.label}>Years of experience</Text>
            <Text style={styles.value}>
              {details.experience}{' '}
              {details.experience === '1' ? 'year' : 'years'}
            </Text>
          </View>

          <View>
            <Text style={styles.label}>Service area</Text>
            <Text style={styles.value}>{details.serviceArea}</Text>
          </View>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: SPACING.md,
  },

  bioInput: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: SPACING.md,
  },

  details: {
    gap: SPACING.md,
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.xs,
  },

  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: 21,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
  },

  disabledButton: {
    opacity: 0.5,
  },

  saveText: {
    color: COLORS.surface,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
});