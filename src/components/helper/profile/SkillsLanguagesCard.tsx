import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

const AVAILABLE_SKILLS = [
  'Kitchen cleaning',
  'Bathroom cleaning',
  'Deep cleaning',
  'Window cleaning',
  'Grocery runs',
];

const AVAILABLE_LANGUAGES = [
  'Telugu',
  'Hindi',
  'English',
  'Tamil',
];

export default function SkillsLanguagesCard() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Kitchen cleaning',
    'Bathroom cleaning',
    'Deep cleaning',
  ]);

  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    'Telugu',
    'Hindi',
    'English',
  ]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((previous) =>
      previous.includes(skill)
        ? previous.filter((item) => item !== skill)
        : [...previous, skill],
    );
  };

  const toggleLanguage = (language: string) => {
    setSelectedLanguages((previous) =>
      previous.includes(language)
        ? previous.filter((item) => item !== language)
        : [...previous, language],
    );
  };

  const renderOption = (
    label: string,
    isSelected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      style={({ pressed }) => [
        styles.option,
        isSelected && styles.selectedOption,
        pressed && styles.pressedOption,
      ]}
    >
      {isSelected ? (
        <View style={styles.checkIcon}>
          <Ionicons
            name="checkmark"
            size={12}
            color={COLORS.surface}
          />
        </View>
      ) : (
        <Ionicons
          name="add"
          size={14}
          color={COLORS.textTertiary}
        />
      )}

      <Text
        style={[
          styles.optionText,
          isSelected && styles.selectedOptionText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <AppCard>
      <SectionHeader
        title="Skills & Languages"
        subtitle="Let customers know what you offer"
      />

      {/* Skills */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Ionicons
              name="construct-outline"
              size={16}
              color={COLORS.primary}
            />
          </View>

          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.sectionSubtitle}>
              Select the services you can perform
            </Text>
          </View>
        </View>

        <View style={styles.optionsContainer}>
          {AVAILABLE_SKILLS.map((skill) =>
            renderOption(
              skill,
              selectedSkills.includes(skill),
              () => toggleSkill(skill),
            ),
          )}
        </View>

        <Text style={styles.selectedCount}>
          {selectedSkills.length} skills selected
        </Text>
      </View>

      <View style={styles.divider} />

      {/* Languages */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={16}
              color={COLORS.primary}
            />
          </View>

          <View>
            <Text style={styles.sectionTitle}>Languages</Text>
            <Text style={styles.sectionSubtitle}>
              Languages you can communicate in
            </Text>
          </View>
        </View>

        <View style={styles.optionsContainer}>
          {AVAILABLE_LANGUAGES.map((language) =>
            renderOption(
              language,
              selectedLanguages.includes(language),
              () => toggleLanguage(language),
            ),
          )}
        </View>

        <Text style={styles.selectedCount}>
          {selectedLanguages.length} languages selected
        </Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.lg,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },

  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  selectedOption: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryMuted,
  },

  pressedOption: {
    opacity: 0.75,
  },

  checkIcon: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  optionText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },

  selectedOptionText: {
    color: COLORS.primaryDark,
    fontWeight: FONT_WEIGHT.semibold,
  },

  selectedCount: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textTertiary,
    marginTop: SPACING.md,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginTop: SPACING.lg,
  },
});