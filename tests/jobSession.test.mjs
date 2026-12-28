import { describe, it } from 'node:test';
import assert from 'node:assert';
import { formatElapsed, getBookingAmount, getElapsedMinutes } from '../src/utils/jobSession.ts';

describe('Job session', () => {
  it('formats time like the customer screen', () => {
    assert.strictEqual(formatElapsed(0), '00h 00m');
    assert.strictEqual(formatElapsed(65), '01h 05m');
  });

  it('measures elapsed time from the start, however long the app was away', () => {
    const start = Date.parse('2026-12-28T08:00:00Z');
    assert.strictEqual(getElapsedMinutes(start, Date.parse('2026-12-28T09:30:59Z')), 90);
    assert.strictEqual(getElapsedMinutes(start, start - 5000), 0);
  });

  it('uses the bill first, then the booking estimate', () => {
    assert.deepStrictEqual(
      getBookingAmount({ billing_summary: { totalAmount: 750 }, price_preview: { gross_amount: 900 } }),
      { amount: 750, isBilled: true }
    );
    assert.deepStrictEqual(getBookingAmount({ price_preview: { gross_amount: 900 } }), {
      amount: 900,
      isBilled: false,
    });
  });

  it('never calculates an amount from rate and hours', () => {
    assert.strictEqual(getBookingAmount({ hourly_rate: 300, estimated_hours: 2 }), null);
  });
});
