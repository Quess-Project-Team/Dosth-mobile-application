export type KycStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export type KycDocumentType =
  | 'GOVERNMENT_ID_FRONT'
  | 'GOVERNMENT_ID_BACK'
  | 'ADDRESS_PROOF'
  | 'SELFIE_WITH_ID';

export interface KycDocument {
  type: KycDocumentType;
  uri: string | null;
  name?: string;
  mimeType?: string | null;
  uploaded: boolean;
}