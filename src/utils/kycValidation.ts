import type { KycDocument, KycDocumentType } from '../types/kyc';
import type { ParsedApiError } from './apiError';

/** Helper-facing messages for KYC mistakes, keyed by the field they belong to. */
export type KycFieldErrors = Partial<Record<KycDocumentType | 'categories', string>>;

export const MAX_KYC_IMAGE_BYTES = 5 * 1024 * 1024;

const DOCUMENT_NAMES: Record<KycDocumentType, string> = {
  GOVERNMENT_ID_FRONT: 'the front of your government ID',
  GOVERNMENT_ID_BACK: 'the back of your government ID',
  ADDRESS_PROOF: 'your address proof',
  SELFIE_WITH_ID: 'a selfie holding your ID',
  PROFILE_PHOTO: 'your profile photograph',
};

const DOCUMENT_TYPES = Object.keys(DOCUMENT_NAMES) as KycDocumentType[];

/** Every problem that blocks submission, so the helper can fix them all at once. */
export function getKycSubmitErrors(
  documents: KycDocument[],
  selectedCategoryIds: number[]
): KycFieldErrors {
  const errors: KycFieldErrors = {};

  for (const type of DOCUMENT_TYPES) {
    const document = documents.find((d) => d.type === type);
    if (!document?.uploaded) {
      errors[type] = `Please upload ${DOCUMENT_NAMES[type]}.`;
    } else if (document.status === 'REJECTED') {
      errors[type] = `This image was rejected. Please replace ${DOCUMENT_NAMES[type]}.`;
    }
  }

  if (selectedCategoryIds.length === 0) {
    errors.categories = 'Please select at least one work category.';
  }

  return errors;
}

export function getKycSummaryMessage(errors: KycFieldErrors): string {
  const missingDocuments = DOCUMENT_TYPES.some((type) => errors[type]);

  if (missingDocuments) {
    return errors.categories
      ? 'Please provide all required documents and select your work category. The fields are marked in red.'
      : 'Please provide all required documents. The fields to fix are marked in red.';
  }

  return errors.categories ?? '';
}

/** Checks a picked file before upload. Returns a message, or null if it is fine. */
export function validateKycImage(file: {
  name?: string;
  mimeType?: string | null;
  size?: number;
}): string | null {
  const mimeType = file.mimeType?.toLowerCase();
  const isImage = mimeType
    ? mimeType === 'image/jpeg' || mimeType === 'image/png'
    : !file.name || /\.(jpe?g|png)$/i.test(file.name);

  if (!isImage) return 'Only JPEG or PNG images are accepted. Please choose another file.';
  if (file.size === 0) return 'This file is empty. Please choose another image.';
  if (file.size && file.size > MAX_KYC_IMAGE_BYTES) {
    return 'This image is larger than 5 MB. Please choose a smaller one.';
  }
  return null;
}

export function getKycUploadErrorMessage(error: ParsedApiError): string {
  if (error.status === 413) return 'This image is larger than 5 MB. Please choose a smaller one.';
  if (error.status === 415) return 'Only JPEG or PNG images are accepted. Please choose another file.';
  if (error.status === 409) return 'Your application was refreshed. Please upload this image again.';
  if (error.isTimeout) return 'The upload took too long. Check your connection and try again.';
  if (error.isNetworkError) return 'Upload failed. Check your internet connection and try again.';
  return error.userMessage;
}

/** Puts backend field errors from submission on the matching document or category field. */
export function mapKycServerErrors(fieldErrors: Record<string, string>): KycFieldErrors {
  const errors: KycFieldErrors = {};

  for (const [field, message] of Object.entries(fieldErrors)) {
    const type = DOCUMENT_TYPES.find((t) => field.toUpperCase().includes(t));
    if (type) {
      errors[type] = message;
    } else if (/categor/i.test(field)) {
      errors.categories = message;
    }
  }

  return errors;
}
