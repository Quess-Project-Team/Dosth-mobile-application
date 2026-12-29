import { describe, it } from 'node:test';
import assert from 'node:assert';
import * as s from '../src/utils/scheduledFulfilment.ts';
import { toCompletedJobs } from '../src/utils/helperJobs.ts';

const now = Date.parse('2026-12-29T04:30:00Z');
const at = (minutes) => now + minutes * 60000;

describe('Scheduled fulfilment rules', () => {
  it('accepts from 60 minutes to 7 days ahead', () => {
    assert.match(s.getScheduleTimeError(at(59), now), /1 hour/);
    assert.strictEqual(s.getScheduleTimeError(at(60), now), null);
    assert.strictEqual(s.getScheduleTimeError(at(7 * 1440), now), null);
    assert.match(s.getScheduleTimeError(at(7 * 1440 + 1), now), /7 days/);
  });

  it('keeps a future committed job off Home until it is due', () => {
    const booking = (minutes, status = 'ASSIGNED') => ({
      status,
      scheduled_fulfilment: { scheduled_at: new Date(at(minutes)).toISOString() },
    });
    assert.strictEqual(s.isFutureCommitment(booking(120), now), true);
    assert.strictEqual(s.isFutureCommitment(booking(45), now), false);
    assert.strictEqual(s.isFutureCommitment(booking(120, 'STARTED'), now), false);
    // Without SSFE data, the older behaviour is kept.
    assert.strictEqual(
      s.isFutureCommitment({ status: 'ASSIGNED', scheduled_at: new Date(at(999)).toISOString() }, now),
      false
    );
  });

  it('counts an offer down on the server clock', () => {
    const offer = { server_time: '2026-01-01T00:00:00Z', expires_at: '2026-01-01T00:02:00Z' };
    assert.strictEqual(s.getOfferSecondsLeft(offer, now, now + 30000), 90);
    assert.strictEqual(s.getOfferSecondsLeft(offer, now, now + 999000), 0);
  });

  it('converts India time to UTC and rejects impossible dates', () => {
    assert.strictEqual(s.indiaDateTimeToIso('2026-12-30', '10:00'), '2026-12-30T04:30:00.000Z');
    assert.strictEqual(s.indiaDateTimeToIso('2027-02-31', '10:00'), null);
    assert.strictEqual(s.indiaDateTimeToIso('2026-12-30', '25:00'), null);
  });

  it('validates service areas and explains backend errors', () => {
    const area = { latitude: 20.29, longitude: 85.82, radius_meters: 5000 };
    assert.strictEqual(s.getServiceAreaError(area), null);
    assert.match(s.getServiceAreaError({ ...area, radius_meters: 100 }), /Radius/);
    assert.match(
      s.getScheduledErrorMessage({ code: 'SCHEDULED_CAPACITY_UNAVAILABLE', userMessage: 'x' }),
      /slot is full/
    );
    assert.strictEqual(s.getScheduledErrorMessage({ userMessage: 'x' }), 'x');
    assert.strictEqual(s.isScheduledUnavailable({ status: 409, code: 'NOT_A_SCHEDULED_BOOKING' }), true);
  });

  it('lists only finished jobs, from either booking shape', () => {
    const jobs = toCompletedJobs([
      { id: 1, status: 'ASSIGNED' },
      { id: 2, status: 'PAID', category: 'Cleaning', billing_summary: { totalAmount: 500 } },
      { id: 3, status: 'COMPLETED', categoryName: 'Cooking', endedAt: '2026-12-01T10:00:00Z' },
    ]);
    assert.deepStrictEqual(jobs.map((j) => [j.id, j.category, j.amount]), [
      [2, 'Cleaning', 500],
      [3, 'Cooking', null],
    ]);
  });
});
