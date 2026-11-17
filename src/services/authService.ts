import type { AuthResponse, UserRole } from '../types/auth';

const MOCK_OTP = '123456';

const MOCK_USERS = {
  CUSTOMER: {
    username: 'Customer123',
    password: 'Customer@123',
    name: 'Test Customer',
  },
  HELPER: {
    username: 'Helper123',
    password: 'Helper@123',
    name: 'Test Helper',
  },
} as const;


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

  async loginWithPassword(
    username: string,
    password: string,
    role: UserRole,
  ): Promise<AuthResponse> {
    if (!__DEV__) {
      throw new Error('Mock login is only available in development.');
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    const mockUser = MOCK_USERS[role];

    if (
      username.trim() !== mockUser.username ||
      password !== mockUser.password
    ) {
      throw new Error('Invalid username or password.');
    }

    return {
      user: {
        id: role === 'CUSTOMER'
          ? 'mock-customer-001'
          : 'mock-helper-001',
        phoneNumber: '',
        role,
        name: mockUser.name,
      },
      tokens: {
        accessToken: `mock-${role.toLowerCase()}-access-token`,
        refreshToken: `mock-${role.toLowerCase()}-refresh-token`,
      },
    };
  },

};
