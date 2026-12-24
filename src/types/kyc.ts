export type KycStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export type KycDocumentType =
  | 'GOVERNMENT_ID_FRONT'
  | 'GOVERNMENT_ID_BACK'
  | 'ADDRESS_PROOF'
  | 'SELFIE_WITH_ID'
  | 'PROFILE_PHOTO';

export interface KycDocument {
  type: KycDocumentType;
  uri: string | null;
  name?: string;
  mimeType?: string | null;
  uploaded: boolean;
  documentId?: number;
  status?: BackendKycDocumentStatus;
  rejectionReason?: string | null;
  revision?: number;
}

// ============================================================================
// Backend Helper KYC DTOs (snake_case matching KycApplicationResponse, etc.)
// ============================================================================

export type BackendKycApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

export type BackendKycDocumentStatus =
  | 'PENDING_APPROVAL'
  | 'UPLOADED'
  | 'APPROVED'
  | 'REJECTED';

export interface KycCategory {
  id: number;
  name: string;
  active: boolean;
}

export interface KycPersonalInformation {
  full_legal_name: string | null;
  date_of_birth: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  pin_code: string | null;
}

export interface KycDocumentResponse {
  document_id: number;
  document_type: KycDocumentType;
  revision: number;
  status: BackendKycDocumentStatus;
  rejection_reason: string | null;
  media_type: string;
  size_bytes: number;
  uploaded_at: string;
  reviewer_user_id: number | null;
  reviewed_at: string | null;
  application_version: number;
}

export interface KycApplicationResponse {
  helper_id: number;
  registered_mobile: string | null;
  phone_verification_established: boolean;
  personal_information: KycPersonalInformation;
  status: BackendKycApplicationStatus;
  version: number;
  submission_number: number;
  reviewer_user_id: number | null;
  reviewer_remarks: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  selected_categories: KycCategory[];
  documents: KycDocumentResponse[];
  review_history: Record<string, unknown>[];
}

export interface KycCategoriesResponse {
  available: KycCategory[];
  selected: KycCategory[];
  version: number;
}

export interface KycDraftPatchPayload {
  expected_version: number;
  full_legal_name?: string | null;
  date_of_birth?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pin_code?: string | null;
}

export interface KycCategorySelectionPayload {
  expected_version: number;
  category_ids: number[];
}
