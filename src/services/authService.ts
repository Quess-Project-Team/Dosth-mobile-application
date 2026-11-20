import api from './api';
import {
  mapBackendAuthResponseToAuthResponse,
  type AuthResponse,
  type BackendUserAuthResponse,
  type BackendUserSummaryResponse,
  type CustomerRegisterRequest,
  type HelperRegisterRequest,
  type UserLoginRequest,
  type UserRole,
} from '../types/auth';

const MOCK_OTP = '123456';

export const authService = {
  /**
   * Registers a new Customer account with the backend API.
   * Endpoint: POST /api/v1/auth/customer/register
   * Note: Successful registration returns HTTP 201 with UserSummaryResponse.
   * It does not return tokens; the user must log in after registering.
   */
  async registerCustomer(
    payload: CustomerRegisterRequest
  ): Promise<BackendUserSummaryResponse> {
    const response = await api.post<BackendUserSummaryResponse>(
      '/auth/customer/register',
      payload
    );
    return response.data;
  },

  /**
   * Registers a new Helper account with the backend API.
   * Endpoint: POST /api/v1/auth/helper/register
   * Note: Successful registration returns HTTP 201 with UserSummaryResponse (approvalStatus: 'PENDING_APPROVAL').
   * It does not return tokens; the user must log in after registering.
   */
  async registerHelper(
    payload: HelperRegisterRequest
  ): Promise<BackendUserSummaryResponse> {
    const response = await api.post<BackendUserSummaryResponse>(
      '/auth/helper/register',
      payload
    );
    return response.data;
  },

  /**
   * Authenticates a Customer or Helper with username and password.
   * Endpoints:
   * - CUSTOMER: POST /api/v1/auth/customer/login
   * - HELPER: POST /api/v1/auth/helper/login
   */
  async loginWithPassword(
    username: string,
    password: string,
    role: UserRole
  ): Promise<AuthResponse> {
    const normalizedUsername = username.trim().toLowerCase();
    const payload: UserLoginRequest = {
      username: normalizedUsername,
      password,
    };

    const endpoint =
      role === 'CUSTOMER'
        ? '/auth/customer/login'
        : '/auth/helper/login';

    const response = await api.post<BackendUserAuthResponse>(
      endpoint,
      payload
    );

    return mapBackendAuthResponseToAuthResponse(response.data);
  },

  async requestOtp(phoneNumber: string): Promise<void> {
    // Simulates an OTP request.
    await new Promise((resolve) => setTimeout(resolve, 500));

    console.log(`Mock OTP for ${phoneNumber}: ${MOCK_OTP}`);
  },

  async verifyOtp(
    phoneNumber: string,
    otp: string,
    role: UserRole,
  ): Promise<AuthResponse> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (otp !== MOCK_OTP) {
      throw new Error('Invalid OTP. Use 123456 for testing.');
    }

    return {
      user: {
        id: 'mock-user-001',
        phoneNumber,
        role,
        name: 'Test User',
      },
      tokens: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      },
    };
  },
};
