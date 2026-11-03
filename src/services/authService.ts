import type { AuthResponse, UserRole } from '../types/auth';

const MOCK_OTP = '123456';

export const authService = {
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