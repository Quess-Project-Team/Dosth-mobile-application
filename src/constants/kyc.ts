import type { KycDocumentType } from '../types/kyc';

export interface KycDocumentConfig {
  type: KycDocumentType;
  title: string;
  description: string;
}

export const KYC_DOCUMENTS: KycDocumentConfig[] = [
  {
    type: 'GOVERNMENT_ID_FRONT',
    title: 'Government ID (Front)',
    description: 'Upload the front side of your government ID.',
  },
  {
    type: 'GOVERNMENT_ID_BACK',
    title: 'Government ID (Back)',
    description: 'Upload the back side of your government ID.',
  },
  {
    type: 'ADDRESS_PROOF',
    title: 'Address proof',
    description: 'Utility bill or rental agreement.',
  },
  {
    type: 'SELFIE_WITH_ID',
    title: 'Selfie holding your ID',
    description: 'Face and ID should be clearly visible.',
  },
  {
    type: 'PROFILE_PHOTO',
    title: 'Profile photograph',
    description: 'A clear portrait of you, without any ID in the frame. Customers see it once approved.',
  },
];