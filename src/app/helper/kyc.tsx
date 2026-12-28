import { useCallback, useEffect, useRef, useState } from 'react';
import { Redirect } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import HelperDetailsForm, {
  type HelperDetails,
} from '../../components/helper/kyc/HelperDetailsForm';
import KycReviewStatus from '../../components/helper/kyc/KycReviewStatus';
import AppButton from '../../components/helper/HelperButton';
import AppCard from '../../components/helper/HelperCard';
import ProfilePhotoCard from '../../components/helper/kyc/ProfilePhotoCard';
import KycDocumentCard from '../../components/helper/kyc/KycDocumentCard';

import { useAuth } from '../../context/authContext';
import { helperKycService, type KycUploadFile } from '../../services/helperKycService';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import {
  getKycSubmitErrors,
  getKycSummaryMessage,
  getKycUploadErrorMessage,
  mapKycServerErrors,
  type KycFieldErrors,
} from '../../utils/kycValidation';

import type {
  KycApplicationResponse,
  KycCategory,
  KycDocument,
  KycDocumentType,
} from '../../types/kyc';

import CategoryChipSelector from '../../components/common/CategoryChipSelector';
import { HELPER_COLORS as COLORS } from '../../constants/helperTheme';
import {
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

const DOCUMENT_GROUPS = [
  {
    title: 'Government ID',
    description: 'Front and back',
    types: ['GOVERNMENT_ID_FRONT', 'GOVERNMENT_ID_BACK'] as KycDocumentType[],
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
  {
    title: 'Profile photograph',
    description: 'Clear portrait, no ID in the frame. JPEG or PNG, up to 5 MB',
    types: ['PROFILE_PHOTO'] as KycDocumentType[],
  },
];

function mapApplicationDocuments(app: KycApplicationResponse): KycDocument[] {
  return (app.documents || []).map((d) => ({
    type: d.document_type,
    uri: null,
    name: `${d.document_type.toLowerCase().replace(/_/g, '-')} (rev ${d.revision})`,
    mimeType: d.media_type,
    uploaded: true,
    documentId: d.document_id,
    status: d.status,
    rejectionReason: d.rejection_reason,
    revision: d.revision,
  }));
}

export default function HelperKycScreen() {
  const { user, isLoading, restoreSession, logout } = useAuth();

  const [isFetchingKyc, setIsFetchingKyc] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [kycApp, setKycApp] = useState<KycApplicationResponse | null>(null);
  const [kycVersion, setKycVersion] = useState(0);

  const [currentStep, setCurrentStep] = useState(1);
  const [helperDetails, setHelperDetails] = useState<HelperDetails | null>(null);
  const [personalServerErrors, setPersonalServerErrors] = useState<
    Partial<Record<keyof HelperDetails, string>>
  >({});

  const [documents, setDocuments] = useState<KycDocument[]>([]);
  const [availableCategories, setAvailableCategories] = useState<KycCategory[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);

  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [uploadingType, setUploadingType] = useState<KycDocumentType | null>(null);
  const [isSubmittingKyc, setIsSubmittingKyc] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submittedAt, setSubmittedAt] = useState('');
  const [fieldErrors, setFieldErrors] = useState<KycFieldErrors>({});

  // Used to scroll the helper to the first marked field.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<string, number>>({});

  const setFieldError = useCallback((field: keyof KycFieldErrors, message?: string) => {
    setFieldErrors((previous) => ({ ...previous, [field]: message }));
    setSubmitMessage('');
  }, []);

  const showFieldErrors = (errors: KycFieldErrors) => {
    setFieldErrors(errors);
    const group = DOCUMENT_GROUPS.find((g) => g.types.some((type) => errors[type]));
    const y = group
      ? (offsets.current.documents ?? 0) + (offsets.current[group.title] ?? 0)
      : errors.categories
        ? offsets.current.categories
        : undefined;
    if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: true });
  };

  const hydrateFromBackend = useCallback(async () => {
    setIsFetchingKyc(true);
    setLoadError('');

    try {
      const [app, catRes] = await Promise.all([
        helperKycService.getKycApplication(),
        helperKycService.getCategories(),
      ]);

      setKycApp(app);
      setKycVersion(app.version);
      setAvailableCategories(catRes.available.filter((c) => c.active));
      setSelectedCategoryIds((catRes.selected || []).map((c) => c.id));
      setDocuments(mapApplicationDocuments(app));

      const pi = app.personal_information;
      if (pi) {
        setHelperDetails({
          fullName: pi.full_legal_name || user?.name || '',
          mobileNumber: app.registered_mobile || user?.phoneNumber || '',
          dateOfBirth: pi.date_of_birth || '',
          address: pi.address_line1 || '',
          city: pi.city || '',
          state: pi.state || '',
          pinCode: pi.pin_code || '',
        });
      }

      if (app.status === 'SUBMITTED' || app.status === 'IN_REVIEW') {
        setSubmittedAt(
          app.submitted_at
            ? new Date(app.submitted_at).toLocaleString()
            : 'Submitted for review'
        );
        setCurrentStep(3);
      } else if (app.status === 'APPROVED') {
        await restoreSession();
      }
    } catch (error) {
      setLoadError(parseApiError(error).userMessage);
    } finally {
      setIsFetchingKyc(false);
    }
  }, [restoreSession, user?.name, user?.phoneNumber]);

  useEffect(() => {
    if (!isLoading && user?.role === 'HELPER' && user.approvalStatus === 'PENDING_APPROVAL') {
      void hydrateFromBackend();
    }
  }, [isLoading, user?.role, user?.approvalStatus, hydrateFromBackend]);

  const handleDetailsContinue = async (details: HelperDetails) => {
    if (isSavingDetails) return;
    setIsSavingDetails(true);
    setPersonalServerErrors({});
    setSubmitMessage('');

    try {
      const updated = await helperKycService.savePersonalDetails({
        expected_version: kycVersion,
        full_legal_name: details.fullName.trim().replace(/\s+/g, ' '),
        date_of_birth: details.dateOfBirth,
        address_line1: details.address.trim(),
        city: details.city.trim(),
        state: details.state.trim(),
        pin_code: details.pinCode.trim(),
      });

      setKycApp(updated);
      setKycVersion(updated.version);
      setHelperDetails(details);
      setCurrentStep(2);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409) {
        await hydrateFromBackend();
        platformAlert.show('KYC Updated', 'Your KYC draft was refreshed. Please try again.');
        return;
      }

      const mappedErrors: Partial<Record<keyof HelperDetails, string>> = {};
      if (parsed.fieldErrors.full_legal_name) mappedErrors.fullName = parsed.fieldErrors.full_legal_name;
      if (parsed.fieldErrors.date_of_birth) mappedErrors.dateOfBirth = parsed.fieldErrors.date_of_birth;
      if (parsed.fieldErrors.address_line1) mappedErrors.address = parsed.fieldErrors.address_line1;
      if (parsed.fieldErrors.city) mappedErrors.city = parsed.fieldErrors.city;
      if (parsed.fieldErrors.state) mappedErrors.state = parsed.fieldErrors.state;
      if (parsed.fieldErrors.pin_code) mappedErrors.pinCode = parsed.fieldErrors.pin_code;

      setPersonalServerErrors(mappedErrors);

      if (Object.keys(mappedErrors).length === 0) {
        platformAlert.error('Unable to Save Details', parsed.userMessage);
      }
    } finally {
      setIsSavingDetails(false);
    }
  };

  const handleUploadDocument = async (type: KycDocumentType, file: KycUploadFile) => {
    if (uploadingType) return;
    setUploadingType(type);
    setFieldError(type);

    try {
      const docRes = await helperKycService.uploadDocument(type, kycVersion, file);
      setKycVersion(docRes.application_version);

      const newDoc: KycDocument = {
        type: docRes.document_type,
        uri: file.uri,
        name: file.name || `${docRes.document_type.toLowerCase()} (rev ${docRes.revision})`,
        mimeType: docRes.media_type,
        uploaded: true,
        documentId: docRes.document_id,
        status: docRes.status,
        rejectionReason: docRes.rejection_reason,
        revision: docRes.revision,
      };

      setDocuments((prev) => [...prev.filter((d) => d.type !== type), newDoc]);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409) {
        await hydrateFromBackend();
      }
      setFieldError(type, getKycUploadErrorMessage(parsed));
    } finally {
      setUploadingType(null);
    }
  };

  const handleDeleteDocument = async (doc: KycDocument) => {
    if (!doc.documentId) {
      setDocuments((prev) => prev.filter((d) => d.type !== doc.type));
      return;
    }

    setUploadingType(doc.type);
    setFieldError(doc.type);
    try {
      await helperKycService.deleteDocument(doc.documentId, kycVersion);
      await hydrateFromBackend();
    } catch (error) {
      setFieldError(doc.type, `Could not remove this image. ${parseApiError(error).userMessage}`);
    } finally {
      setUploadingType(null);
    }
  };

  const toggleCategory = (categoryId: number) => {
    setFieldError('categories');
    setSelectedCategoryIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId]
    );
  };

  const handleSubmit = async () => {
    if (isSubmittingKyc || uploadingType) return;

    const errors = getKycSubmitErrors(documents, selectedCategoryIds);
    if (Object.keys(errors).length > 0) {
      showFieldErrors(errors);
      setSubmitMessage(getKycSummaryMessage(errors));
      return;
    }

    setFieldErrors({});
    setIsSubmittingKyc(true);
    setSubmitMessage('');

    try {
      const catResponse = await helperKycService.saveCategories({
        expected_version: kycVersion,
        category_ids: selectedCategoryIds,
      });
      setKycVersion(catResponse.version);

      const submittedApp = await helperKycService.submitKycApplication(catResponse.version);
      setKycApp(submittedApp);
      setKycVersion(submittedApp.version);
      setSubmittedAt(
        submittedApp.submitted_at
          ? new Date(submittedApp.submitted_at).toLocaleString()
          : 'Just now'
      );
      setCurrentStep(3);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409) {
        await hydrateFromBackend();
      }
      const serverErrors = mapKycServerErrors(parsed.fieldErrors);
      showFieldErrors(serverErrors);
      const fieldMsgs = Object.values(parsed.fieldErrors);
      setSubmitMessage(fieldMsgs.length > 0 ? fieldMsgs.join('. ') : parsed.userMessage);
    } finally {
      setIsSubmittingKyc(false);
    }
  };

  const handleCheckStatus = async () => {
    if (isCheckingStatus) return;
    setIsCheckingStatus(true);
    try {
      const app = await helperKycService.getKycApplication();
      setKycApp(app);
      setKycVersion(app.version);

      if (app.status === 'APPROVED') {
        await restoreSession();
        platformAlert.success('KYC Approved', 'Your helper account is approved! Redirecting...');
      } else if (app.status === 'REJECTED') {
        setDocuments(mapApplicationDocuments(app));
        setCurrentStep(2);
        platformAlert.warning(
          'KYC Requires Correction',
          app.reviewer_remarks || 'Please review the remarks and resubmit your KYC.'
        );
      } else {
        platformAlert.show(
          'Verification Status',
          `Current status: ${app.status}. Reviews usually complete within 1 working day.`
        );
      }
    } catch (error) {
      platformAlert.error('Status Check Failed', parseApiError(error).userMessage);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  // Preserve exact auth route guards tested in sessionAndLogout.test.mjs
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (user.role === 'CUSTOMER') {
    return <Redirect href="/customer/(tabs)" />;
  }

  if (user.approvalStatus === 'APPROVED') {
    return <Redirect href="/helper/(tabs)" />;
  }

  if (user.approvalStatus !== 'PENDING_APPROVAL') {
    return <Redirect href="/(auth)/login" />;
  }

  if (isFetchingKyc) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: COLORS.error, marginBottom: SPACING.md, textAlign: 'center', paddingHorizontal: 24 }}>
          {loadError}
        </Text>
        <AppButton title="Retry" onPress={() => void hydrateFromBackend()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Progress Header */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.progressEyebrow}>Join as a helper</Text>
            <Text style={styles.stepText}>Step {currentStep} of 3</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.stepCounter}>
              <Text style={styles.stepCounterText}>{currentStep}/3</Text>
            </View>
            <Pressable onPress={() => void logout()} hitSlop={8}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
            </Pressable>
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

      {kycApp?.status === 'REJECTED' && kycApp.reviewer_remarks && currentStep !== 3 ? (
        <View style={styles.validationContainer}>
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
          <Text style={styles.validationMessage}>
            Reviewer feedback: {kycApp.reviewer_remarks}
          </Text>
        </View>
      ) : null}

      {/* Step 1: Helper Details */}
      {currentStep === 1 && (
        <HelperDetailsForm
          initialMobileNumber={user?.phoneNumber ?? ''}
          initialValues={helperDetails ?? undefined}
          isSubmitting={isSavingDetails}
          serverErrors={personalServerErrors}
          onContinue={(details) => void handleDetailsContinue(details)}
        />
      )}

      {/* Step 2: Identity Verification */}
      {currentStep === 2 && (
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.introContainer}>
            <View style={styles.introIcon}>
              <Ionicons name="shield-checkmark-outline" size={26} color={COLORS.primary} />
            </View>
            <Text style={styles.introTitle}>Verify your identity</Text>
            <Text style={styles.introDescription}>
              Customers only see helpers verified by MyDosth. Upload clear JPEG or PNG images of your documents.
            </Text>
          </View>

          <View style={styles.reviewInfo}>
            <View style={styles.reviewInfoIcon}>
              <Ionicons name="time-outline" size={18} color={COLORS.warning} />
            </View>
            <View style={styles.reviewInfoTextContainer}>
              <Text style={styles.reviewInfoTitle}>Usually reviewed within 1 working day</Text>
              <Text style={styles.reviewInfoSubtitle}>
                Make sure your documents are clear and readable.
              </Text>
            </View>
          </View>

          <View
            style={styles.section}
            onLayout={(e) => {
              offsets.current.documents = e.nativeEvent.layout.y;
            }}
          >
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Identity documents</Text>
              <Text style={styles.sectionCaption}>5 JPEG/PNG images required</Text>
            </View>

            {DOCUMENT_GROUPS.map((group) => (
              <View
                key={group.title}
                onLayout={(e) => {
                  offsets.current[group.title] = e.nativeEvent.layout.y;
                }}
              >
                {group.types.includes('PROFILE_PHOTO') ? (
                  <ProfilePhotoCard
                    document={documents.find((d) => d.type === 'PROFILE_PHOTO')}
                    uploading={uploadingType === 'PROFILE_PHOTO'}
                    disabled={Boolean(uploadingType)}
                    error={fieldErrors.PROFILE_PHOTO}
                    onError={(message) => setFieldError('PROFILE_PHOTO', message)}
                    onUpload={(file) => handleUploadDocument('PROFILE_PHOTO', file)}
                    onRemove={handleDeleteDocument}
                  />
                ) : (
                  <KycDocumentCard
                    title={group.title}
                    description={group.description}
                    documentTypes={group.types}
                    documents={documents}
                    uploadingType={uploadingType}
                    errors={fieldErrors}
                    onError={setFieldError}
                    onUploadDocument={handleUploadDocument}
                    onDeleteDocument={handleDeleteDocument}
                    onDocumentsChange={setDocuments}
                  />
                )}
              </View>
            ))}
          </View>

          <View
            style={styles.section}
            onLayout={(e) => {
              offsets.current.categories = e.nativeEvent.layout.y;
            }}
          >
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Work you can do</Text>
              <Text style={styles.sectionCaption}>Select all that apply</Text>
            </View>

            <CategoryChipSelector
              categories={availableCategories}
              selectedIds={selectedCategoryIds}
              onToggle={toggleCategory}
            />

            {fieldErrors.categories ? (
              <Text style={styles.fieldError} accessibilityRole="alert">
                {fieldErrors.categories}
              </Text>
            ) : null}
          </View>

          <AppCard style={styles.privacyCard}>
            <View style={styles.privacyContent}>
              <View style={styles.privacyIconContainer}>
                <Ionicons name="lock-closed" size={18} color={COLORS.primary} />
              </View>
              <View style={styles.privacyTextContainer}>
                <Text style={styles.privacyTitle}>Your information is protected</Text>
                <Text style={styles.privacyText}>
                  Documents are stored privately and only accessed by authorized MyDosth reviewers.
                </Text>
              </View>
            </View>
          </AppCard>

          {!!submitMessage && (
            <View style={styles.validationContainer}>
              <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
              <Text style={styles.validationMessage}>{submitMessage}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <AppButton
              title="Submit for review"
              onPress={() => void handleSubmit()}
              loading={isSubmittingKyc}
              disabled={isSubmittingKyc || Boolean(uploadingType)}
              fullWidth
              size="large"
            />

            <AppButton
              title="Go back"
              onPress={() => {
                setCurrentStep(1);
                setSubmitMessage('');
              }}
              variant="outline"
              disabled={isSubmittingKyc}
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
          applicationStatus={kycApp?.status}
          isChecking={isCheckingStatus}
          onCheckStatus={() => void handleCheckStatus()}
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
    backgroundColor: COLORS.progress,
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
  fieldError: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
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
