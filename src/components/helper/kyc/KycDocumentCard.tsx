import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import * as DocumentPicker from 'expo-document-picker';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../HelperCard';
import AppButton from '../HelperButton';
import type { KycUploadFile } from '../../../services/helperKycService';
import { validateKycImage, type KycFieldErrors } from '../../../utils/kycValidation';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

import type {
  KycDocument,
  KycDocumentType,
} from '../../../types/kyc';

interface KycDocumentCardProps {
  title: string;
  description: string;
  documents: KycDocument[];
  documentTypes: KycDocumentType[];
  uploadingType?: KycDocumentType | null;
  errors?: KycFieldErrors;
  onError: (type: KycDocumentType, message?: string) => void;
  onUploadDocument?: (type: KycDocumentType, file: KycUploadFile) => Promise<void>;
  onDeleteDocument?: (document: KycDocument) => Promise<void>;
  onDocumentsChange: (documents: KycDocument[]) => void;
}

export default function KycDocumentCard({
  title,
  description,
  documents,
  documentTypes,
  uploadingType = null,
  errors = {},
  onError,
  onUploadDocument,
  onDeleteDocument,
  onDocumentsChange,
}: KycDocumentCardProps) {
  const getDocument = (type: KycDocumentType) =>
    documents.find((document) => document.type === type);

  const getSlotLabel = (type: KycDocumentType) => {
    switch (type) {
      case 'GOVERNMENT_ID_FRONT':
        return 'Front side';

      case 'GOVERNMENT_ID_BACK':
        return 'Back side';

      case 'ADDRESS_PROOF':
        return 'Address proof';

      case 'SELFIE_WITH_ID':
        return 'Selfie holding ID';

      case 'PROFILE_PHOTO':
        return 'Profile photograph';

      default:
        return 'Document';
    }
  };

  const handleUpload = async (type: KycDocumentType) => {
    if (uploadingType) return;
    onError(type);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets.length) {
        return;
      }

      const selectedFile = result.assets[0];

      const problem = validateKycImage(selectedFile);
      if (problem) {
        onError(type, problem);
        return;
      }

      if (onUploadDocument) {
        await onUploadDocument(type, {
          uri: selectedFile.uri,
          name: selectedFile.name,
          mimeType: selectedFile.mimeType,
          file: (selectedFile as { file?: unknown }).file,
        });
        return;
      }

      const updatedDocument: KycDocument = {
        type,
        uri: selectedFile.uri,
        name: selectedFile.name,
        mimeType: selectedFile.mimeType,
        uploaded: false,
      };

      const updatedDocuments = [
        ...documents.filter((document) => document.type !== type),
        updatedDocument,
      ];

      onDocumentsChange(updatedDocuments);
    } catch (error) {
      console.error('Document selection failed:', error);

      onError(type, 'We could not open that file. Please try selecting it again.');
    }
  };

  const handleRemove = (type: KycDocumentType) => {
    if (uploadingType) return;
    const doc = getDocument(type);
    if (doc && onDeleteDocument) {
      void onDeleteDocument(doc);
      return;
    }
    onDocumentsChange(
      documents.filter((document) => document.type !== type),
    );
  };

  return (
    <AppCard
      style={documentTypes.some((type) => errors[type]) ? styles.cardError : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>{title}</Text>

            <View style={styles.secureBadge}>
              <Ionicons
                name="lock-closed"
                size={11}
                color={COLORS.success}
              />
              <Text style={styles.secureBadgeText}>Secure upload</Text>
            </View>
          </View>
        </View>

        <Text style={styles.description}>{description}</Text>
      </View>

      {/* Documents */}
      <View style={styles.documentList}>
        {documentTypes.map((type, index) => {
          const document = getDocument(type);
          const isSelected = Boolean(document?.uploaded || document?.uri);
          const isUploading = uploadingType === type;
          const isRejected = document?.status === 'REJECTED';
          const error = errors[type];

          return (
            <View
              key={type}
              style={[
                styles.documentItem,
                index === 0 && styles.firstDocumentItem,
              ]}
            >
              <View style={styles.documentInfo}>
                {/* Document Icon */}
                <View
                  style={[
                    styles.iconContainer,
                    isSelected && styles.iconContainerSelected,
                  ]}
                >
                  {isUploading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Ionicons
                      name={isSelected ? 'document-text' : 'document-outline'}
                      size={22}
                      color={
                        isRejected
                          ? COLORS.error
                          : isSelected
                          ? COLORS.success
                          : COLORS.primary
                      }
                    />
                  )}
                </View>

                {/* Document Details */}
                <View style={styles.documentDetails}>
                  <Text style={styles.documentTitle}>
                    {getSlotLabel(type)}
                  </Text>

                  {isUploading ? (
                    <Text style={styles.helperText}>Uploading image...</Text>
                  ) : isSelected ? (
                    <>
                      <Text
                        style={styles.fileName}
                        numberOfLines={1}
                        ellipsizeMode="middle"
                      >
                        {document?.name ??
                          (document?.revision
                            ? `Revision ${document.revision} (${document.mimeType || 'image'})`
                            : 'Uploaded document')}
                      </Text>

                      <View style={styles.statusContainer}>
                        <Ionicons
                          name={isRejected ? 'alert-circle' : 'checkmark-circle'}
                          size={14}
                          color={isRejected ? COLORS.error : COLORS.success}
                        />

                        <Text
                          style={[
                            styles.selectedText,
                            isRejected && { color: COLORS.error },
                          ]}
                        >
                          {isRejected
                            ? document?.rejectionReason || 'Rejected — replace document'
                            : document?.status === 'APPROVED'
                            ? 'Approved'
                            : document?.uploaded
                            ? 'Uploaded to server'
                            : 'Document selected'}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <Text style={styles.helperText}>
                      JPEG or PNG image (max 5 MB)
                    </Text>
                  )}
                </View>

                {/* Status Indicator */}
                <View
                  style={[
                    styles.statusDot,
                    isSelected
                      ? styles.statusDotSelected
                      : styles.statusDotEmpty,
                  ]}
                />
              </View>

              {error ? (
                <View style={styles.errorRow} accessibilityRole="alert">
                  <Ionicons name="alert-circle" size={14} color={COLORS.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Actions */}
              {isSelected ? (
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => void handleUpload(type)}
                    disabled={Boolean(uploadingType)}
                    accessibilityRole="button"
                    accessibilityLabel={`Replace ${getSlotLabel(type)}`}
                    style={({ pressed }) => [
                      styles.actionButton,
                      pressed && styles.actionButtonPressed,
                    ]}
                  >
                    <Ionicons
                      name="refresh-outline"
                      size={15}
                      color={COLORS.primary}
                    />
                    <Text style={styles.actionText}>Replace</Text>
                  </Pressable>

                  {document?.status !== 'APPROVED' && (
                    <>
                      <View style={styles.actionDivider} />

                      <Pressable
                        onPress={() => handleRemove(type)}
                        disabled={Boolean(uploadingType)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${getSlotLabel(type)}`}
                        style={({ pressed }) => [
                          styles.removeButton,
                          pressed && styles.removeButtonPressed,
                        ]}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={17}
                          color={COLORS.error}
                        />
                      </Pressable>
                    </>
                  )}
                </View>
              ) : (
                <AppButton
                  title={isUploading ? 'Uploading...' : 'Upload image'}
                  variant="outline"
                  size="small"
                  loading={isUploading}
                  disabled={Boolean(uploadingType)}
                  onPress={() => void handleUpload(type)}
                />
              )}
            </View>
          );
        })}
      </View>

      {/* Footer Security Note */}
      <View style={styles.securityNote}>
        <Ionicons
          name="shield-checkmark-outline"
          size={16}
          color={COLORS.textSecondary}
        />

        <Text style={styles.securityNoteText}>
          Your documents are encrypted and stored securely.
        </Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  cardError: {
    borderColor: COLORS.error,
    borderWidth: 1.5,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: SPACING.sm,
  },

  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
  },

  header: {
    marginBottom: SPACING.lg,
  },

  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTextContainer: {
    flex: 1,
  },

  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },

  secureBadgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.success,
    fontWeight: FONT_WEIGHT.medium,
  },

  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },

  documentList: {
    gap: SPACING.sm,
  },

  documentItem: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  firstDocumentItem: {
    borderTopWidth: 0,
    paddingTop: 0,
  },

  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconContainerSelected: {
    backgroundColor: COLORS.successLight,
  },

  documentDetails: {
    flex: 1,
  },

  documentTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
  },

  fileName: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  helperText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textTertiary,
    marginTop: 4,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },

  selectedText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.success,
    fontWeight: FONT_WEIGHT.medium,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 2,
  },

  statusDotSelected: {
    backgroundColor: COLORS.success,
  },

  statusDotEmpty: {
    backgroundColor: COLORS.border,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
    paddingHorizontal: SPACING.xs,
  },

  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },

  actionButtonPressed: {
    opacity: 0.65,
  },

  actionText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold,
  },

  actionDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },

  removeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },

  removeButtonPressed: {
    opacity: 0.6,
  },

  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  securityNoteText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});