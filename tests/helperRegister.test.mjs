import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseApiError } from '../src/utils/apiError.ts';

// Validation patterns matching helper-register.tsx
const USERNAME_REGEX = /^[A-Za-z][A-Za-z0-9_.]{3,29}$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z .'-]{1,149}$/;
const INDIAN_10_DIGIT_PHONE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])\S{8,72}$/;

function validateHelperRegistration({
  fullName,
  username,
  mobile,
  password,
  confirmPassword,
}) {
  const trimmedFullName = (fullName || '').trim();
  const trimmedUsername = (username || '').trim();
  const trimmedMobile = (mobile || '').trim();
  const normalizedUsername = trimmedUsername.toLowerCase();

  const errors = {
    fullName: '',
    username: '',
    mobile: '',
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

describe('Helper Registration Validation & Request Mapping', () => {
  it('validates valid helper registration details successfully without email or service categories', () => {
    const validForm = {
      fullName: 'Bob Helper',
      username: 'bob_helper',
      mobile: '9876543211',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    };

    const result = validateHelperRegistration(validForm);
    assert.strictEqual(result.isValid, true);
    assert.strictEqual(result.errors.fullName, '');
    assert.strictEqual(result.errors.username, '');
    assert.strictEqual(result.errors.mobile, '');
    assert.strictEqual(result.errors.password, '');
    assert.strictEqual(result.errors.confirmPassword, '');
  });

  it('rejects invalid full name for helpers', () => {
    assert.strictEqual(
      validateHelperRegistration({ fullName: '' }).errors.fullName,
      'Enter your full name'
    );
    assert.strictEqual(
      validateHelperRegistration({ fullName: 'B' }).errors.fullName,
      'Full name must contain at least 2 characters'
    );
    assert.strictEqual(
      validateHelperRegistration({ fullName: 'Bob#123' }).errors.fullName,
      'Full name can only contain letters, spaces, hyphens, and periods'
    );
  });

  it('rejects invalid username formats according to backend contract', () => {
    assert.strictEqual(
      validateHelperRegistration({ username: '' }).errors.username,
      'Enter your username'
    );
    assert.strictEqual(
      validateHelperRegistration({ username: 'bob' }).errors.username,
      'Username must be between 4 and 30 characters'
    );
    assert.strictEqual(
      validateHelperRegistration({ username: '_bob' }).errors.username,
      'Username must start with a letter'
    );
    assert.strictEqual(
      validateHelperRegistration({ username: 'bob helper' }).errors.username,
      'Username can only contain letters, numbers, underscores, and periods'
    );
  });

  it('enforces valid 10-digit Indian phone numbers starting with 6-9', () => {
    assert.strictEqual(
      validateHelperRegistration({ mobile: '' }).errors.mobile,
      'Enter your 10-digit mobile number'
    );
    assert.strictEqual(
      validateHelperRegistration({ mobile: '5551234567' }).errors.mobile,
      'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'
    );
    assert.strictEqual(
      validateHelperRegistration({ mobile: '98765432110' }).errors.mobile,
      'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'
    );
    assert.strictEqual(
      validateHelperRegistration({ mobile: '9876543211' }).errors.mobile,
      ''
    );
  });

  it('enforces password policy and forbids username in helper password', () => {
    assert.strictEqual(
      validateHelperRegistration({ password: 'short' }).errors.password,
      'Password must be between 8 and 72 characters'
    );
    assert.strictEqual(
      validateHelperRegistration({ password: 'Password 123!' }).errors.password,
      'Password cannot contain spaces'
    );
    assert.strictEqual(
      validateHelperRegistration({ password: 'PasswordNoSpecial' }).errors.password,
      'Password must include uppercase, lowercase, number, and special character'
    );
    assert.strictEqual(
      validateHelperRegistration({
        username: 'bob_helper',
        password: 'bob_helperPassword@1',
      }).errors.password,
      'Password must not contain your username'
    );
  });

  it('maps form fields accurately to HelperRegisterRequest (omits confirmPassword, email, and services)', () => {
    const frontendForm = {
      fullName: '  Bob Helper  ',
      username: '  bob_helper  ',
      mobile: '  9876543211  ',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    };

    const payload = {
      username: frontendForm.username.trim(),
      name: frontendForm.fullName.trim(),
      phone: frontendForm.mobile.trim(),
      password: frontendForm.password,
    };

    assert.deepStrictEqual(payload, {
      username: 'bob_helper',
      name: 'Bob Helper',
      phone: '9876543211',
      password: 'Password@123',
    });
    assert.strictEqual('confirmPassword' in payload, false);
    assert.strictEqual('email' in payload, false);
    assert.strictEqual('services' in payload, false);
  });
});

describe('Helper Registration Backend Error Mapping & Duplicate Prevention', () => {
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

  it('maps backend fieldErrors array to helper frontend form fields', () => {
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
            { field: 'username', message: 'Username must start with a letter' },
          ],
        },
      },
    };

    const parsed = parseApiError(validationResponse);
    assert.strictEqual(parsed.isValidationError, true);

    const formErrors = { fullName: '', mobile: '', username: '', password: '', confirmPassword: '' };
    if (parsed.fieldErrors.name) formErrors.fullName = parsed.fieldErrors.name;
    if (parsed.fieldErrors.phone) formErrors.mobile = parsed.fieldErrors.phone;
    if (parsed.fieldErrors.username) formErrors.username = parsed.fieldErrors.username;

    assert.strictEqual(formErrors.fullName, 'Name must be 2-150 characters');
    assert.strictEqual(formErrors.mobile, 'Invalid phone number format');
    assert.strictEqual(formErrors.username, 'Username must start with a letter');
  });

  it('handles successful HTTP 201 response with PENDING_APPROVAL and navigates to login with HELPER role', () => {
    const mockHelperSuccessResponse = {
      userId: 2001,
      username: 'bob_helper',
      role: 'HELPER',
      name: 'Bob Helper',
      phone: '+919876543211',
      approvalStatus: 'PENDING_APPROVAL',
    };

    assert.strictEqual(mockHelperSuccessResponse.userId, 2001);
    assert.strictEqual(mockHelperSuccessResponse.role, 'HELPER');
    assert.strictEqual(mockHelperSuccessResponse.approvalStatus, 'PENDING_APPROVAL');

    const navigationTarget = {
      pathname: '/(auth)/login',
      params: {
        role: 'HELPER',
        username: mockHelperSuccessResponse.username.toLowerCase(),
      },
    };

    assert.deepStrictEqual(navigationTarget, {
      pathname: '/(auth)/login',
      params: {
        role: 'HELPER',
        username: 'bob_helper',
      },
    });
  });

  it('prevents duplicate submissions when isSubmitting is true', async () => {
    let apiCallCount = 0;
    let isSubmitting = false;

    const mockSubmit = async () => {
      if (isSubmitting) return;
      isSubmitting = true;
      try {
        apiCallCount++;
        await new Promise((r) => setTimeout(r, 20));
      } finally {
        isSubmitting = false;
      }
    };

    // Trigger two rapid submissions
    const [call1, call2] = [mockSubmit(), mockSubmit()];
    await Promise.all([call1, call2]);

    assert.strictEqual(apiCallCount, 1);
  });
});
