import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getActivePromotionalBanners,
  isPromotionPlacement,
} from '../src/utils/dynamicPromotionValidation.ts';
import {
  getPromotionalCarouselLayout,
} from '../src/utils/promotionalCarouselLayout.ts';

describe('Task 7: Promotional Banners & Carousel', () => {
  const now = Date.parse('2026-12-17T10:00:00Z');

  it('validates backend placement values', () => {
    assert.equal(isPromotionPlacement('CUSTOMER_HOME'), true);
    assert.equal(isPromotionPlacement('SERVICE_DETAILS'), true);
    assert.equal(isPromotionPlacement('BOOKING'), true);
    assert.equal(isPromotionPlacement('HOME_CAROUSEL'), false);
  });

  it('filters active, placement-matched, in-window banners and sorts by displayOrder', () => {
    const banners = [
      {
        id: 'b-2',
        title: 'Second',
        placement: 'CUSTOMER_HOME',
        active: true,
        displayOrder: 2,
        startsAt: '2026-12-17T00:00:00Z',
        endsAt: '2026-12-18T00:00:00Z',
        imageUrl: '/api/v1/promotions/banners/b-2/image?v=1',
        action: { type: 'CATEGORY', categoryId: 1 },
      },
      {
        id: 'b-1',
        title: 'First',
        placement: 'CUSTOMER_HOME',
        active: true,
        displayOrder: 1,
        startsAt: '2026-12-17T00:00:00Z',
        endsAt: '2026-12-18T00:00:00Z',
        imageUrl: '/api/v1/promotions/banners/b-1/image?v=1',
        action: { type: 'OFFER', offerId: 'offer-1' },
      },
      {
        id: 'b-expired',
        title: 'Expired',
        placement: 'CUSTOMER_HOME',
        active: true,
        displayOrder: 0,
        startsAt: '2026-12-15T00:00:00Z',
        endsAt: '2026-12-16T00:00:00Z',
        imageUrl: '/api/v1/promotions/banners/b-expired/image?v=1',
        action: { type: 'CATEGORY', categoryId: 1 },
      },
      {
        id: 'b-other',
        title: 'Other Placement',
        placement: 'BOOKING',
        active: true,
        displayOrder: 0,
        imageUrl: '/api/v1/promotions/banners/b-other/image?v=1',
        action: { type: 'CATEGORY', categoryId: 1 },
      },
    ];

    const active = getActivePromotionalBanners(banners, 'CUSTOMER_HOME', now);
    assert.deepEqual(active.map((b) => b.id), ['b-1', 'b-2']);
  });

  it('uses responsive page sizing before the carousel width is measured', () => {
    assert.deepEqual(getPromotionalCarouselLayout(0), {
      pageWidth: '100%',
      snapInterval: undefined,
    });
  });

  it('uses the measured width for page sizing and snapping when available', () => {
    assert.deepEqual(getPromotionalCarouselLayout(360), {
      pageWidth: 360,
      snapInterval: 360,
    });
  });
});
