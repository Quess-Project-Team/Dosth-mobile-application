import { useState } from 'react';

import { Redirect } from 'expo-router';

import {
  ActivityIndicator,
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
  const { user, isLoading } = useAuth();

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
    setSubmitMessage('');
  };

  const handleBack = () => {
    setCurrentStep(1);
    setSubmitMessage('');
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

  // Wait until authentication state is restored.
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </View>
    );
  }

  // Prevent unauthenticated users from accessing KYC.
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Redirect Customers to Customer tabs.
  if (user.role === 'CUSTOMER') {
    return <Redirect href="/customer/(tabs)" />;
  }

  // Redirect approved helpers directly to helper tabs.
  if (user.approvalStatus === 'APPROVED') {
    return <Redirect href="/helper/(tabs)" />;
  }

  // Block rejected, suspended, or unsupported statuses from KYC.
  if (user.approvalStatus !== 'PENDING_APPROVAL') {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <View style={styles.screen}>
      {/* Progress Header */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.progressEyebrow}>
              HELPER VERIFICATION
            </Text>

            <Text style={styles.stepText}>
              Step {currentStep} of 3
            </Text>
          </View>

          <View style={styles.stepCounter}>
            <Text style={styles.stepCounterText}>
              {currentStep}/3
            </Text>
          </View>
        </View>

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
          {/* Intro */}
          <View style={styles.introContainer}>
            <View style={styles.introIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={26}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.introTitle}>
              Verify your identity
            </Text>

            <Text style={styles.introDescription}>
              Customers only see helpers verified by Dosth.
              Upload your documents to get started.
            </Text>
          </View>

          {/* Review Info */}
          <View style={styles.reviewInfo}>
            <View style={styles.reviewInfoIcon}>
              <Ionicons
                name="time-outline"
                size={18}
                color={COLORS.warning}
              />
            </View>

            <View style={styles.reviewInfoTextContainer}>
              <Text style={styles.reviewInfoTitle}>
                Usually reviewed within 1 working day
              </Text>

              <Text style={styles.reviewInfoSubtitle}>
                Make sure your documents are clear and readable.
              </Text>
            </View>
          </View>

          {/* Document Uploads */}
          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>
                Identity documents
              </Text>

              <Text style={styles.sectionCaption}>
                4 documents required
              </Text>
            </View>

            {DOCUMENT_GROUPS.map((group, index) => (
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

          {/* Work Categories */}
          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>
                Work you can do
              </Text>

              <Text style={styles.sectionCaption}>
                Select all that apply
              </Text>
            </View>

            <View style={styles.categoryContainer}>
              {WORK_CATEGORIES.map((category) => {
                const isSelected =
                  selectedCategories.includes(category);

                return (
                  <View
                    key={category}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categorySelected,
                    ]}
                  >
                    <Text
                      onPress={() => toggleCategory(category)}
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: isSelected,
                      }}
                      style={[
                        styles.categoryText,
                        isSelected && styles.categorySelectedText,
                      ]}
                    >
                      {category}
                    </Text>

                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={COLORS.textInverse}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          {/* Privacy */}
          <AppCard style={styles.privacyCard}>
            <View style={styles.privacyContent}>
              <View style={styles.privacyIconContainer}>
                <Ionicons
                  name="lock-closed"
                  size={18}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.privacyTextContainer}>
                <Text style={styles.privacyTitle}>
                  Your information is protected
                </Text>

                <Text style={styles.privacyText}>
                  Documents are stored privately and only accessed
                  by authorized Dosth reviewers.
                </Text>
              </View>
            </View>
          </AppCard>

          {/* Validation */}
          {!!submitMessage && (
            <View style={styles.validationContainer}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={COLORS.error}
              />

              <Text style={styles.validationMessage}>
                {submitMessage}
              </Text>
            </View>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <AppButton
              title="Submit for review"
              onPress={handleSubmit}
              fullWidth
              size="large"
            />

            <AppButton
              title="Go back"
              onPress={handleBack}
              variant="outline"
              fullWidth
              style={styles.backButton}
            />
          </View>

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  progressContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  progressEyebrow: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.2,
    marginBottom: SPACING.xs,
  },

  stepText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },

  stepCounter: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },

  stepCounterText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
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
    paddingBottom: SPACING.xxl,
  },

  introContainer: {
    marginBottom: SPACING.lg,
  },

  introIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  introTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.sm,
  },

  introDescription: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
  },

  reviewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },

  reviewInfoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  reviewInfoTextContainer: {
    flex: 1,
  },

  reviewInfoTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  reviewInfoSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 3,
    lineHeight: 18,
  },

  section: {
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },

  sectionHeading: {
    marginBottom: SPACING.xs,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  sectionCaption: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },

  categorySelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  categorySelectedText: {
    color: COLORS.textInverse,
  },

  privacyCard: {
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  privacyContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },

  privacyIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  privacyTextContainer: {
    flex: 1,
  },

  privacyTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.xs,
  },

  privacyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },

  validationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: 12,
    backgroundColor: COLORS.errorLight,
    marginBottom: SPACING.md,
  },

  validationMessage: {
    flex: 1,
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },

  actions: {
    marginTop: SPACING.sm,
  },

  backButton: {
    marginTop: SPACING.md,
  },

  bottomSpacing: {
    height: SPACING.xl,
  },
});