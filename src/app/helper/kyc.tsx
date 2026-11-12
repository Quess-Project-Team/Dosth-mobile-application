import { useState } from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import HelperDetailsForm, {
  type HelperDetails,
} from '../../components/helper/kyc/HelperDetailsForm';

import KycReviewStatus from '../../components/helper/kyc/KycReviewStatus';

import SectionHeader from '../../components/common/SectionHeader';
import AppButton from '../../components/common/AppButton';
import AppCard from '../../components/common/AppCard';

import KycDocumentCard from '../../components/helper/kyc/KycDocumentCard';

import { useAuth } from '../../context/authContext';

import { KYC_DOCUMENTS } from '../../constants/kyc';

import type {
  KycDocument,
  KycDocumentType,
} from '../../types/kyc';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

const DOCUMENT_GROUPS = [
  {
    title: 'Government ID',
    description: 'Front and back',
    types: [
      'GOVERNMENT_ID_FRONT',
      'GOVERNMENT_ID_BACK',
    ] as KycDocumentType[],
  },
  {
    title: 'Address proof',
    description: 'Utility bill or rental agreement',
    types: ['ADDRESS_PROOF'] as KycDocumentType[],
  },
  {
    title: 'Selfie holding your ID',
    description: 'Face and ID clearly visible',
    types: ['SELFIE_WITH_ID'] as KycDocumentType[],
  },
];

const WORK_CATEGORIES = [
  'Cleaning',
  'Errands',
  'Handyman',
  'Emergency help',
];

export default function HelperKycScreen() {
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);

  const [helperDetails, setHelperDetails] =
    useState<HelperDetails | null>(null);

  const [documents, setDocuments] = useState<KycDocument[]>([]);

  const [selectedCategories, setSelectedCategories] =
    useState<string[]>([]);

  const [submitMessage, setSubmitMessage] = useState('');

  const [submittedAt, setSubmittedAt] = useState('');

  const handleDetailsContinue = (details: HelperDetails) => {
    setHelperDetails(details);
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category],
    );
  };

  const handleSubmit = () => {
    const missingDocuments = KYC_DOCUMENTS.filter(
      (config) =>
        !documents.some(
          (document) =>
            document.type === config.type && document.uri,
        ),
    );

    if (missingDocuments.length > 0) {
      setSubmitMessage(
        'Please select all required documents before continuing.',
      );
      return;
    }

    if (selectedCategories.length === 0) {
      setSubmitMessage(
        'Please select at least one work category.',
      );
      return;
    }

    // Temporary local transition for UI testing.
    // Replace with backend submission after API integration.
    const currentTime = new Date().toLocaleTimeString(
      [],
      {
        hour: '2-digit',
        minute: '2-digit',
      },
    );

    setSubmittedAt(`Today, ${currentTime}`);
    setSubmitMessage('');
    setCurrentStep(3);
  };

  const handleCheckStatus = () => {
    // TODO: Connect to the backend KYC status API.
  };

  return (
    <View style={styles.screen}>
      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        <Text style={styles.stepText}>
          Step {currentStep} of 3
        </Text>

        <View style={styles.progressBars}>
          {[1, 2, 3].map((step) => (
            <View
              key={step}
              style={[
                styles.progressBar,
                step <= currentStep && styles.progressActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Step 1: Helper Details */}
      {currentStep === 1 && (
        <HelperDetailsForm
          initialMobileNumber={user?.phoneNumber ?? ''}
          initialValues={helperDetails ?? undefined}
          onContinue={handleDetailsContinue}
        />
      )}

      {/* Step 2: Identity Verification */}
      {currentStep === 2 && (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <SectionHeader
            title="Verify your identity"
            subtitle="Customers only see helpers we have verified."
          />

          <Text style={styles.reviewNote}>
            Review usually takes one working day.
          </Text>

          {/* Document uploads */}
          <View style={styles.section}>
            {DOCUMENT_GROUPS.map((group) => (
              <KycDocumentCard
                key={group.title}
                title={group.title}
                description={group.description}
                documentTypes={group.types}
                documents={documents}
                onDocumentsChange={setDocuments}
              />
            ))}
          </View>

          {/* Work categories */}
          <View style={styles.section}>
            <SectionHeader title="Work you can do" />

            <View style={styles.categoryContainer}>
              {WORK_CATEGORIES.map((category) => {
                const isSelected =
                  selectedCategories.includes(category);

                return (
                  <Text
                    key={category}
                    onPress={() => toggleCategory(category)}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categorySelected,
                    ]}
                  >
                    {category}
                  </Text>
                );
              })}
            </View>
          </View>

          {/* Privacy notice */}
          <AppCard style={styles.privacyCard}>
            <View style={styles.privacyContent}>
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color={COLORS.primary}
              />

              <Text style={styles.privacyText}>
                Documents are stored privately and only opened by
                Dosth reviewers.
              </Text>
            </View>
          </AppCard>

          {!!submitMessage && (
            <Text style={styles.validationMessage}>
              {submitMessage}
            </Text>
          )}

          <AppButton
            title="Submit for review"
            onPress={handleSubmit}
            fullWidth
            size="large"
          />

          <AppButton
            title="Back"
            onPress={handleBack}
            variant="outline"
            fullWidth
            style={styles.backButton}
          />

          <View style={styles.bottomSpacing} />
        </ScrollView>
      )}

      {/* Step 3: KYC Review Status */}
      {currentStep === 3 && (
        <KycReviewStatus
          submittedAt={submittedAt}
          onCheckStatus={handleCheckStatus}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  progressContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  stepText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },

  progressBars: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  progressBar: {
    flex: 1,
    height: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.border,
  },

  progressActive: {
    backgroundColor: COLORS.primary,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    padding: SPACING.lg,
  },

  reviewNote: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginBottom: SPACING.lg,
    marginTop: -SPACING.sm,
  },

  section: {
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  categoryChip: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  categorySelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    color: COLORS.textInverse,
  },

  privacyCard: {
    marginBottom: SPACING.lg,
  },

  privacyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  privacyText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },

  validationMessage: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    marginBottom: SPACING.md,
  },

  backButton: {
    marginTop: SPACING.md,
  },

  bottomSpacing: {
    height: SPACING.xl,
  },
});