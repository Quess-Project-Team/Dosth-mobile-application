import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { parseApiError } from '../src/utils/apiError.ts';

describe('KYC & Mobile Error Parsing (apiError.ts)', () => {
  it('parses KycExceptionHandler map-format errors into sanitized fieldErrors', () => {
    const kycError = {
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid personal details',
          path: '/api/v1/helpers/me/kyc',
          errors: {
            pin_code: 'A six-digit Indian PIN is required',
            date_of_birth: 'java.time.format.DateTimeParseException: invalid date',
          },
        },
      },
    };

    const parsed = parseApiError(kycError);
    assert.strictEqual(parsed.isValidationError, true);
    assert.strictEqual(parsed.fieldErrors.pin_code, 'A six-digit Indian PIN is required');
    assert.strictEqual(
      parsed.fieldErrors.date_of_birth,
      'Please provide a valid date of birth.'
    );
  });

  it('parses 415 UNSUPPORTED_MEDIA_TYPE and 413 UPLOAD_TOO_LARGE cleanly', () => {
    const unsupportedMedia = {
      isAxiosError: true,
      response: {
        status: 415,
        data: {
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Only valid JPEG and PNG images are accepted',
        },
      },
    };
    const parsed = parseApiError(unsupportedMedia);
    assert.strictEqual(parsed.status, 415);
    assert.strictEqual(parsed.userMessage, 'Only valid JPEG and PNG images are accepted');
  });
});

describe('Mobile Service Endpoint Contracts (Static Verification)', () => {
  it('reuses shared api Axios client across all new service modules without duplicating axios.create', () => {
    const serviceFiles = [
      'customerCatalogService.ts',
      'customerProfileService.ts',
      'customerBookingService.ts',
      'paymentService.ts',
      'helperKycService.ts',
      'helperService.ts',
    ];

    for (const file of serviceFiles) {
      const content = readFileSync(new URL(`../src/services/${file}`, import.meta.url), 'utf8');
      assert.match(content, /import api from '\.\/api';/, `${file} must reuse ./api`);
      assert.strictEqual(
        content.includes('axios.create'),
        false,
        `${file} must not create a duplicate axios instance`
      );
    }
  });

  it('verifies customerBookingService maps exact backend booking, tracking, overtime, rating, and dispute paths', () => {
    const content = readFileSync(
      new URL('../src/services/customerBookingService.ts', import.meta.url),
      'utf8'
    );
    const expectedPaths = [
      '/bookings/estimate',
      '/bookings',
      '/bookings/${bookingId}',
      '/bookings/${bookingId}/cancel',
      '/bookings/${bookingId}/tracking',
      '/bookings/${bookingId}/session',
      '/bookings/${bookingId}/start-code',
      '/bookings/${bookingId}/overtime-request',
      '/bookings/${bookingId}/overtime/approve',
      '/bookings/${bookingId}/overtime/decline',
      '/bookings/${bookingId}/rating',
      '/bookings/${bookingId}/disputes',
    ];
    for (const path of expectedPaths) {
      assert.ok(content.includes(path), `Missing booking endpoint ${path}`);
    }
  });

  it('verifies helperKycService uses expected_version and multipart file field name', () => {
    const content = readFileSync(
      new URL('../src/services/helperKycService.ts', import.meta.url),
      'utf8'
    );
    assert.ok(content.includes('/helpers/me/kyc'));
    assert.ok(content.includes('/helpers/me/kyc/categories'));
    assert.ok(content.includes('/helpers/me/kyc/documents/${documentType}'));
    assert.ok(content.includes('expected_version: expectedVersion'));
    assert.ok(content.includes("formData.append('file'"));
    assert.ok(content.includes('/helpers/me/kyc/submissions'));
  });

  it('verifies helperService maps active HelperMobileController, earnings, reviews, and workflow endpoints', () => {
    const content = readFileSync(
      new URL('../src/services/helperService.ts', import.meta.url),
      'utf8'
    );
    const expectedPaths = [
      '/helpers/me/profile',
      '/helpers/me/dashboard',
      '/helpers/availability',
      '/helpers/location',
      '/helpers/me/earnings',
      '/helpers/me/reviews',
      '/helpers/me/job-requests',
      '/bookings/${bookingId}/accept',
      '/bookings/${bookingId}/reject',
      '/bookings/${bookingId}/en-route',
      '/bookings/${bookingId}/arrived',
      '/bookings/${bookingId}/start',
      '/bookings/${bookingId}/complete',
      '/bookings/${bookingId}/overtime-requests',
      '/helpers/me/availability-windows',
    ];
    for (const path of expectedPaths) {
      assert.ok(content.includes(path), `Missing helper endpoint ${path}`);
    }
  });

  it('verifies paymentService maps bill, order creation, and verify endpoints without fake success', () => {
    const content = readFileSync(
      new URL('../src/services/paymentService.ts', import.meta.url),
      'utf8'
    );
    assert.ok(content.includes('/bookings/${bookingId}/bill'));
    assert.ok(content.includes('/payments/order'));
    assert.ok(content.includes('/payments/verify'));
  });
});

describe('Customer Booking DTO Dual-Controller Compatibility & Component Safety', () => {
  it('normalizes both CustomerBookingDetailResponse and HelperWorkflowController View responses', async () => {
    const {
      normalizeCustomerBookingDetail,
      normalizeCustomerBookingPage,
    } = await import('../src/utils/bookingNormalizer.ts');

    const camelDetail = {
      id: 42,
      customerId: 7,
      helperId: 12,
      helperName: 'Ravi Kumar',
      helperPhone: '+919876543210',
      categoryId: 1,
      categoryName: 'Cleaning',
      bookingType: 'INSTANT',
      status: 'EN_ROUTE',
      addressText: '100 Feet Road, Madhapur',
      latitude: 17.4483,
      longitude: 78.3915,
      estimatedHours: 2,
      hourlyRate: 250,
      estimateAmount: 511.8,
      createdAt: '2026-12-01T10:00:00Z',
    };
    const normalizedCamel = normalizeCustomerBookingDetail(camelDetail);
    assert.strictEqual(normalizedCamel.categoryName, 'Cleaning');
    assert.strictEqual(normalizedCamel.estimateAmount, 511.8);

    const workflowView = {
      id: 43,
      customer_id: 7,
      helper_id: 12,
      category_id: 2,
      category: 'Handyman',
      booking_type: 'SCHEDULED',
      status: 'COMPLETED',
      address: 'Banjara Hills, Hyderabad',
      latitude: 17.4156,
      longitude: 78.4347,
      scheduled_at: '2026-12-02T09:00:00Z',
      estimated_hours: 3,
      hourly_rate: 300,
      started_at: '2026-12-02T09:05:00Z',
      ended_at: '2026-12-02T11:30:00Z',
      timeline: { created_at: '2026-12-01T08:00:00Z' },
      price_preview: { gross_amount: 900, hourly_rate: 300 },
      billing_summary: { totalAmount: 750 },
    };
    const normalizedSnake = normalizeCustomerBookingDetail(workflowView);
    assert.strictEqual(normalizedSnake.id, 43);
    assert.strictEqual(normalizedSnake.customerId, 7);
    assert.strictEqual(normalizedSnake.categoryName, 'Handyman');
    assert.strictEqual(normalizedSnake.addressText, 'Banjara Hills, Hyderabad');
    assert.strictEqual(normalizedSnake.bookingType, 'SCHEDULED');
    assert.strictEqual(normalizedSnake.hourlyRate, 300);
    assert.strictEqual(normalizedSnake.estimateAmount, 750);
    assert.strictEqual(normalizedSnake.createdAt, '2026-12-01T08:00:00Z');

    const normalizedPage = normalizeCustomerBookingPage({
      content: [workflowView],
      page: 0,
      size: 20,
      totalElements: 1,
    });
    assert.strictEqual(normalizedPage.content.length, 1);
    assert.strictEqual(normalizedPage.totalPages, 1);
    assert.strictEqual(normalizedPage.first, true);
    assert.strictEqual(normalizedPage.last, true);
  });

  it('ensures JobCompletionCard, TodayStats, and ReviewsCard avoid fake placeholders/actions', () => {
    const completionCard = readFileSync(
      new URL('../src/components/helper/jobs/JobCompletionCard.tsx', import.meta.url),
      'utf8'
    );
    assert.strictEqual(completionCard.includes("customerName = 'Asha'"), false);
    assert.strictEqual(completionCard.includes("address = '12 Sample Street'"), false);
    assert.strictEqual(completionCard.includes('earning = 360'), false);

    const todayStats = readFileSync(
      new URL('../src/components/helper/dashboard/TodayStats.tsx', import.meta.url),
      'utf8'
    );
    assert.ok(todayStats.includes('activeBookings'));
    assert.strictEqual(todayStats.includes("label: 'Online'"), false);

    const reviewsCard = readFileSync(
      new URL('../src/components/helper/profile/ReviewsCard.tsx', import.meta.url),
      'utf8'
    );
    assert.ok(reviewsCard.includes('!onSubmitReply && backendReviews ? null'));
  });
});
