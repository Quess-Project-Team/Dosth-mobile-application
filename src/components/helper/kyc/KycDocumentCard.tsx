import {
  Alert,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import * as DocumentPicker from 'expo-document-picker';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';
import AppButton from '../../common/AppButton';

import {
  COLORS,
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
  onDocumentsChange: (documents: KycDocument[]) => void;
}

export default function KycDocumentCard({
  title,
  description,
  documents,
  documentTypes,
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

      default:
        return 'Document';
    }
  };

  const handleUpload = async (type: KycDocumentType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets.length) {
        return;
      }

      const selectedFile = result.assets[0];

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

      Alert.alert(
        'Unable to select document',
        'Something went wrong while selecting your document. Please try again.',
      );
    }
  };

  const handleRemove = (type: KycDocumentType) => {
    onDocumentsChange(
      documents.filter((document) => document.type !== type),
    );
  };

  return (
    <AppCard>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        <Text style={styles.description}>{description}</Text>
      </View>

      <View style={styles.documentList}>
        {documentTypes.map((type) => {
          const document = getDocument(type);

          return (
            <View key={type} style={styles.documentItem}>
              <View style={styles.documentInfo}>
                <View style={styles.iconContainer}>
                  <Ionicons
                    name="document-text-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.documentDetails}>
                  <Text style={styles.documentTitle}>
                    {getSlotLabel(type)}
                  </Text>

                  {document?.uri ? (
                    <>
                      <Text
                        style={styles.fileName}
                        numberOfLines={1}
                        ellipsizeMode="middle"
                      >
                        {document.name ?? 'Selected document'}
                      </Text>

                      <View style={styles.statusContainer}>
                        <Ionicons
                          name="checkmark-circle"
                          size={14}
                          color={COLORS.primary}
                        />

                        <Text style={styles.selectedText}>
                          Selected
                        </Text>
                      </View>
                    </>
                  ) : (
                    <Text style={styles.helperText}>
                      No document selected
                    </Text>
                  )}
                </View>
              </View>

              {document?.uri ? (
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => handleUpload(type)}
                    accessibilityRole="button"
                    accessibilityLabel={`Replace ${getSlotLabel(type)}`}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionText}>Replace</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleRemove(type)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${getSlotLabel(type)}`}
                    style={styles.removeButton}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={COLORS.error}
                    />
                  </Pressable>
                </View>
              ) : (
                <AppButton
                  title="Upload"
                  variant="outline"
                  size="small"
                  onPress={() => handleUpload(type)}
                />
              )}
            </View>
          );
        })}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.md,
  },

  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  documentList: {
    gap: SPACING.md,
  },

  documentItem: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: SPACING.xxs,
  },

  helperText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xxs,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
    marginTop: SPACING.xxs,
  },

  selectedText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.medium,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  actionButton: {
    paddingVertical: SPACING.sm,
  },

  actionText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold,
  },

  removeButton: {
    padding: SPACING.sm,
  },
});