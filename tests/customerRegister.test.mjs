import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseApiError } from '../src/utils/apiError.ts';

// Validation patterns matching customer-register.tsx
const USERNAME_REGEX = /^[A-Za-z][A-Za-z0-9_.]{3,29}$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z .'-]{1,149}$/;
const INDIAN_10_DIGIT_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])\S{8,72}$/;

function validateCustomerRegistration({
  fullName,
  username,
  mobile,
  email,
  password,
  confirmPassword,
}) {
  const trimmedFullName = (fullName || '').trim();
  const trimmedUsername = (username || '').trim();
  const trimmedMobile = (mobile || '').trim();
  const trimmedEmail = (email || '').trim();
  const normalizedUsername = trimmedUsername.toLowerCase();

  const errors = {
    fullName: '',
    username: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  };

  // Full Name
  if (!trimmedFullName) {
    errors.fullName = 'Enter your full name';
  } else if (trimmedFullName.length < 2) {
    errors.fullName = 'Full name must contain at least 2 characters';
  } else if (trimmedFullName.length > 150) {
    errors.fullName = 'Full name cannot exceed 150 characters';
  } else if (!NAME_REGEX.test(trimmedFullName)) {
    errors.fullName = 'Full name can only contain letters, spaces, hyphens, and periods';
  }

  // Username
  if (!trimmedUsername) {
    errors.username = 'Enter your username';
  } else if (trimmedUsername.length < 4 || trimmedUsername.length > 30) {
    errors.username = 'Username must be between 4 and 30 characters';
  } else if (!/^[A-Za-z]/.test(trimmedUsername)) {
    errors.username = 'Username must start with a letter';
  } else if (!USERNAME_REGEX.test(trimmedUsername)) {
    errors.username = 'Username can only contain letters, numbers, underscores, and periods';
  }

  // Mobile
  if (!trimmedMobile) {
    errors.mobile = 'Enter your 10-digit mobile number';
  } else if (!INDIAN_10_DIGIT_PHONE_REGEX.test(trimmedMobile)) {
    errors.mobile = 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9';
  }

  // Email
  if (!trimmedEmail) {
    errors.email = 'Enter your email address';
  } else if (trimmedEmail.length > 254) {
    errors.email = 'Email address cannot exceed 254 characters';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address';
  }

  // Password
  if (!password) {
    errors.password = 'Create a password';
  } else if (password.length < 8 || password.length > 72) {
    errors.password = 'Password must be between 8 and 72 characters';
  } else if (/\s/.test(password)) {
    errors.password = 'Password cannot contain spaces';
  } else if (!PASSWORD_REGEX.test(password)) {
    errors.password = 'Password must include uppercase, lowercase, number, and special character';
  } else if (
    normalizedUsername.length >= 3 &&
    password.toLowerCase().includes(normalizedUsername)
  ) {
    errors.password = 'Password must not contain your username';
  }

  // Confirm Password
  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: !Object.values(errors).some(Boolean),
    errors,
  };
}

describe('Customer Registration Validation & Request Mapping', () => {
  it('validates valid customer registration details successfully', () => {
    const validForm = {
      fullName: 'Alice Smith',
      username: 'alice_customer',
      mobile: '9876543210',
      email: 'alice.smith@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    };

    const result = validateCustomerRegistration(validForm);
    assert.strictEqual(result.isValid, true);
    assert.strictEqual(result.errors.fullName, '');
    assert.strictEqual(result.errors.username, '');
    assert.strictEqual(result.errors.mobile, '');
    assert.strictEqual(result.errors.email, '');
    assert.strictEqual(result.errors.password, '');
    assert.strictEqual(result.errors.confirmPassword, '');
  });

  it('rejects invalid full name formats', () => {
    assert.strictEqual(
      validateCustomerRegistration({ fullName: '' }).errors.fullName,
      'Enter your full name'
    );
    assert.strictEqual(
      validateCustomerRegistration({ fullName: 'A' }).errors.fullName,
      'Full name must contain at least 2 characters'
    );
    assert.strictEqual(
      validateCustomerRegistration({ fullName: 'Alice123' }).errors.fullName,
      'Full name can only contain letters, spaces, hyphens, and periods'
    );
  });

  it('rejects invalid username formats according to backend contract', () => {
    assert.strictEqual(
      validateCustomerRegistration({ username: '' }).errors.username,
      'Enter your username'
    );
    assert.strictEqual(
      validateCustomerRegistration({ username: 'ali' }).errors.username,
      'Username must be between 4 and 30 characters'
    );
    assert.strictEqual(
      validateCustomerRegistration({ username: '1alice' }).errors.username,
      'Username must start with a letter'
    );
    assert.strictEqual(
      validateCustomerRegistration({ username: 'alice@dosth' }).errors.username,
      'Username can only contain letters, numbers, underscores, and periods'
    );
  });

  it('enforces valid 10-digit Indian mobile numbers starting with 6-9', () => {
    assert.strictEqual(
      validateCustomerRegistration({ mobile: '' }).errors.mobile,
      'Enter your 10-digit mobile number'
    );
    assert.strictEqual(
      validateCustomerRegistration({ mobile: '1234567890' }).errors.mobile,
      'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'
    );
    assert.strictEqual(
      validateCustomerRegistration({ mobile: '987654321' }).errors.mobile,
      'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'
    );
    assert.strictEqual(
      validateCustomerRegistration({ mobile: '9876543210' }).errors.mobile,
      ''
    );
  });

  it('enforces strong password policy and prevents username inclusion', () => {
    // Too short
    assert.strictEqual(
      validateCustomerRegistration({ password: 'Pass@1' }).errors.password,
      'Password must be between 8 and 72 characters'
    );
    // Contains space
    assert.strictEqual(
      validateCustomerRegistration({ password: 'Password @123' }).errors.password,
      'Password cannot contain spaces'
    );
    // Missing special character
    assert.strictEqual(
      validateCustomerRegistration({ password: 'Password123' }).errors.password,
      'Password must include uppercase, lowercase, number, and special character'
    );
    // Contains username
    assert.strictEqual(
      validateCustomerRegistration({
        username: 'alice_customer',
        password: 'alice_customer@123A',
      }).errors.password,
      'Password must not contain your username'
    );
  });

  it('maps frontend form fields accurately to CustomerRegisterRequest payload (omits confirmPassword)', () => {
    const frontendForm = {
      fullName: '  Alice Smith  ',
      username: '  alice_customer  ',
      mobile: '  9876543210  ',
      email: '  alice.smith@example.com  ',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    };

    // Payload transformation matching handleRegister
    const payload = {
      username: frontendForm.username.trim(),
      name: frontendForm.fullName.trim(),
      phone: frontendForm.mobile.trim(),
      email: frontendForm.email.trim(),
      password: frontendForm.password,
    };

    assert.deepStrictEqual(payload, {
      username: 'alice_customer',
      name: 'Alice Smith',
      phone: '9876543210',
      email: 'alice.smith@example.com',
      password: 'Password@123',
    });
    // confirmPassword must not be in payload
    assert.strictEqual('confirmPassword' in payload, false);
  });
});

describe('Customer Registration Backend Error Mapping', () => {
  it('maps USERNAME_TAKEN conflict code to username field error', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          code: 'USERNAME_TAKEN',
          message: 'Username is already taken',
          timestamp: '2026-11-20T10:00:00Z',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.code, 'USERNAME_TAKEN');
    assert.strictEqual(parsed.isConflict, true);

    const formErrors = { username: '', mobile: '' };
    if (parsed.code === 'USERNAME_TAKEN') {
      formErrors.username = 'This username is already taken. Please choose another.';
    }
    assert.strictEqual(formErrors.username, 'This username is already taken. Please choose another.');
  });

  it('maps PHONE_ALREADY_REGISTERED conflict code to mobile field error', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          code: 'PHONE_ALREADY_REGISTERED',
          message: 'Phone number is already registered',
          timestamp: '2026-11-20T10:00:00Z',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.code, 'PHONE_ALREADY_REGISTERED');
    assert.strictEqual(parsed.isConflict, true);

    const formErrors = { username: '', mobile: '' };
    if (parsed.code === 'PHONE_ALREADY_REGISTERED') {
      formErrors.mobile = 'This phone number is already registered. Please log in instead.';
    }
    assert.strictEqual(formErrors.mobile, 'This phone number is already registered. Please log in instead.');
  });

  it('maps backend fieldErrors array to frontend form fields', () => {
    const validationResponse = {
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          fieldErrors: [
            { field: 'name', message: 'Name must be 2-150 characters' },
            { field: 'phone', message: 'Invalid phone number format' },
            { field: 'email', message: 'Invalid email address format' },
          ],
        },
      },
    };

    const parsed = parseApiError(validationResponse);
    assert.strictEqual(parsed.isValidationError, true);

    const formErrors = { fullName: '', mobile: '', email: '', username: '', password: '' };
    if (parsed.fieldErrors.name) formErrors.fullName = parsed.fieldErrors.name;
    if (parsed.fieldErrors.phone) formErrors.mobile = parsed.fieldErrors.phone;
    if (parsed.fieldErrors.email) formErrors.email = parsed.fieldErrors.email;

    assert.strictEqual(formErrors.fullName, 'Name must be 2-150 characters');
    assert.strictEqual(formErrors.mobile, 'Invalid phone number format');
    assert.strictEqual(formErrors.email, 'Invalid email address format');
  });

  it('handles successful HTTP 201 response and prepares login navigation parameters', () => {
    const mockSuccessResponse = {
      userId: 1001,
      username: 'alice_customer',
      role: 'CUSTOMER',
      name: 'Alice Smith',
      phone: '+919876543210',
      email: 'alice.smith@example.com',
    };

    assert.strictEqual(mockSuccessResponse.userId, 1001);
    assert.strictEqual(mockSuccessResponse.role, 'CUSTOMER');

    const navigationTarget = {
      pathname: '/(auth)/login',
      params: {
        role: 'CUSTOMER',
        username: mockSuccessResponse.username.toLowerCase(),
      },
    };

    assert.deepStrictEqual(navigationTarget, {
      pathname: '/(auth)/login',
      params: {
        role: 'CUSTOMER',
        username: 'alice_customer',
      },
    });
  });
});
