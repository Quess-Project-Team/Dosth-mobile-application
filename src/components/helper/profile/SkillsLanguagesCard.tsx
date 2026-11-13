import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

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

  return (
    <AppCard>
      <SectionHeader title="Skills & Languages" />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills</Text>

        <View style={styles.optionsContainer}>
          {AVAILABLE_SKILLS.map((skill) => {
            const isSelected = selectedSkills.includes(skill);

            return (
              <Pressable
                key={skill}
                onPress={() => toggleSkill(skill)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                style={[
                  styles.option,
                  isSelected && styles.selectedOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.selectedOptionText,
                  ]}
                >
                  {isSelected ? '✓  ' : '+  '}
                  {skill}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Languages</Text>

        <View style={styles.optionsContainer}>
          {AVAILABLE_LANGUAGES.map((language) => {
            const isSelected = selectedLanguages.includes(language);

            return (
              <Pressable
                key={language}
                onPress={() => toggleLanguage(language)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                style={[
                  styles.option,
                  isSelected && styles.selectedOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.selectedOptionText,
                  ]}
                >
                  {isSelected ? '✓  ' : '+  '}
                  {language}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.md,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.sm,
  },

  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  option: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  selectedOption: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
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

  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginTop: SPACING.lg,
  },
});