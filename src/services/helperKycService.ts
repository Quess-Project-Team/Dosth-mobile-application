import { Platform } from 'react-native';
import api from './api';
import type {
  KycApplicationResponse,
  KycCategoriesResponse,
  KycCategorySelectionPayload,
  KycDocumentResponse,
  KycDocumentType,
  KycDraftPatchPayload,
} from '../types/kyc';

export interface KycUploadFile {
  uri: string;
  name?: string;
  mimeType?: string | null;
  file?: unknown;
}

export const helperKycService = {
  async getKycApplication(): Promise<KycApplicationResponse> {
    const response = await api.get<KycApplicationResponse>('/helpers/me/kyc');
    return response.data;
  },

  async savePersonalDetails(
    payload: KycDraftPatchPayload
  ): Promise<KycApplicationResponse> {
    const response = await api.patch<KycApplicationResponse>('/helpers/me/kyc', payload);
    return response.data;
  },

  async getCategories(): Promise<KycCategoriesResponse> {
    const response = await api.get<KycCategoriesResponse>('/helpers/me/kyc/categories');
    return response.data;
  },

  async saveCategories(
    payload: KycCategorySelectionPayload
  ): Promise<KycCategoriesResponse> {
    const response = await api.put<KycCategoriesResponse>(
      '/helpers/me/kyc/categories',
      payload
    );
    return response.data;
  },

  async uploadDocument(
    documentType: KycDocumentType,
    expectedVersion: number,
    uploadFile: KycUploadFile
  ): Promise<KycDocumentResponse> {
    const formData = new FormData();
    const mimeType = uploadFile.mimeType || 'image/jpeg';
    const fileName =
      uploadFile.name || `${documentType.toLowerCase()}.${mimeType.includes('png') ? 'png' : 'jpg'}`;

    if (Platform.OS === 'web') {
      if (typeof Blob !== 'undefined' && uploadFile.file instanceof Blob) {
        formData.append('file', uploadFile.file, fileName);
      } else {
        const fetched = await fetch(uploadFile.uri);
        const blob = await fetched.blob();
        formData.append('file', blob, fileName);
      }
    } else {
      formData.append('file', {
        uri: uploadFile.uri,
        name: fileName,
        type: mimeType,
      } as unknown as Blob);
    }

    const response = await api.put<KycDocumentResponse>(
      `/helpers/me/kyc/documents/${documentType}`,
      formData,
      {
        params: { expected_version: expectedVersion },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      }
    );

    return response.data;
  },

  async getDocumentMetadata(documentId: number): Promise<KycDocumentResponse> {
    const response = await api.get<KycDocumentResponse>(
      `/helpers/me/kyc/documents/${documentId}`
    );
    return response.data;
  },

  async getDocumentContent(documentId: number): Promise<Blob> {
    const response = await api.get<Blob>(
      `/helpers/me/kyc/documents/${documentId}/content`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  async deleteDocument(documentId: number, expectedVersion: number): Promise<void> {
    await api.delete<void>(`/helpers/me/kyc/documents/${documentId}`, {
      params: { expected_version: expectedVersion },
    });
  },

  async submitKycApplication(expectedVersion: number): Promise<KycApplicationResponse> {
    const response = await api.post<KycApplicationResponse>('/helpers/me/kyc/submissions', {
      expected_version: expectedVersion,
    });
    return response.data;
  },
};
