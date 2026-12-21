import { Platform } from 'react-native';
import api from './api';
import type {
  CustomerAddress,
  CustomerAddressRequest,
  CustomerNotification,
  CustomerProfile,
  CustomerProfileUpdateRequest,
  DeviceRegistrationRequest,
  PageResponse,
  ProfilePictureUploadResponse,
} from '../types/customer';
export interface ProfilePictureFile {
  uri: string;
  name: string;
  mimeType: string;
  file?: Blob | null;
}

export const customerProfileService = {
  async getProfile(): Promise<CustomerProfile> {
    const response = await api.get<CustomerProfile>('/customers/me');
    return response.data;
  },
  async getProfilePictureBlob(): Promise<Blob> {
    const response = await api.get<Blob>(
      '/customers/me/profile-picture',
      {
        responseType: 'blob',
      }
    );

    return response.data;
  },
  async updateProfile(payload: CustomerProfileUpdateRequest): Promise<CustomerProfile> {
    const response = await api.patch<CustomerProfile>('/customers/me', payload);
    return response.data;
  },
  async uploadProfilePicture(
    uploadFile: ProfilePictureFile
  ): Promise<ProfilePictureUploadResponse> {
    const formData = new FormData();

    if (Platform.OS === 'web') {
      let blob: Blob;

      if (uploadFile.file instanceof Blob) {
        blob = uploadFile.file;
      } else {
        const fetched = await fetch(uploadFile.uri);

        if (!fetched.ok) {
          throw new Error('Unable to read the selected image.');
        }

        blob = await fetched.blob();
      }

      formData.append('file', blob, uploadFile.name);
    } else {
      formData.append(
        'file',
        {
          uri: uploadFile.uri,
          name: uploadFile.name,
          type: uploadFile.mimeType,
        } as unknown as Blob
      );
    }

    const response = await api.put<ProfilePictureUploadResponse>(
      '/customers/me/profile-picture',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      }
    );

    return response.data;
  },

  async deleteProfilePicture(): Promise<void> {
    await api.delete<void>('/customers/me/profile-picture');
  },

  async listAddresses(): Promise<CustomerAddress[]> {
    const response = await api.get<CustomerAddress[]>('/me/addresses');
    return response.data;
  },

  async createAddress(payload: CustomerAddressRequest): Promise<CustomerAddress> {
    const response = await api.post<CustomerAddress>('/me/addresses', payload);
    return response.data;
  },

  async updateAddress(
    addressId: number,
    payload: CustomerAddressRequest
  ): Promise<CustomerAddress> {
    const response = await api.patch<CustomerAddress>(`/me/addresses/${addressId}`, payload);
    return response.data;
  },

  async deleteAddress(addressId: number): Promise<void> {
    await api.delete<void>(`/me/addresses/${addressId}`);
  },

  async listNotifications(page = 0, size = 20): Promise<PageResponse<CustomerNotification>> {
    const response = await api.get<PageResponse<CustomerNotification>>('/notifications', {
      params: { page, size },
    });
    return response.data;
  },

  async registerDevice(
    installationId: string,
    payload: DeviceRegistrationRequest
  ): Promise<void> {
    await api.put<void>(`/me/devices/${encodeURIComponent(installationId)}`, payload);
  },
};
