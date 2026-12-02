import api from './api';
import type {
  CustomerAddress,
  CustomerAddressRequest,
  CustomerNotification,
  CustomerProfile,
  CustomerProfileUpdateRequest,
  DeviceRegistrationRequest,
  PageResponse,
} from '../types/customer';

export const customerProfileService = {
  async getProfile(): Promise<CustomerProfile> {
    const response = await api.get<CustomerProfile>('/customers/me');
    return response.data;
  },

  async updateProfile(payload: CustomerProfileUpdateRequest): Promise<CustomerProfile> {
    const response = await api.patch<CustomerProfile>('/customers/me', payload);
    return response.data;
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
