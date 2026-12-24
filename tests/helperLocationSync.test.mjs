import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isStaleLocation400Error,
  sendLocationWithStaleRetry,
} from '../src/utils/helperLocationSync.ts';

test('sendLocationWithStaleRetry submits once on success without retry', async () => {
  let acquireCount = 0;
  let submitCount = 0;

  const result = await sendLocationWithStaleRetry(
    async () => {
      acquireCount += 1;
      return {
        latitude: 12.9716,
        longitude: 77.5946,
        captured_at: new Date().toISOString(),
      };
    },
    async () => {
      submitCount += 1;
      return { status: 'ONLINE' };
    }
  );

  assert.equal(acquireCount, 1);
  assert.equal(submitCount, 1);
  assert.equal(result?.availability.status, 'ONLINE');
});

test('sendLocationWithStaleRetry retries exactly once on HTTP 400 STALE_LOCATION with fresh location and timestamp', async () => {
  let acquireCount = 0;
  let submitCount = 0;
  const submittedPayloads = [];

  const result = await sendLocationWithStaleRetry(
    async () => {
      acquireCount += 1;
      return {
        latitude: 12.9716 + acquireCount * 0.0001,
        longitude: 77.5946,
        captured_at: `2026-12-24T10:00:0${acquireCount}.000Z`,
      };
    },
    async (payload) => {
      submitCount += 1;
      submittedPayloads.push(payload);
      if (submitCount === 1) {
        throw {
          isAxiosError: true,
          response: { status: 400, data: { code: 'STALE_LOCATION', message: 'Stale' } },
        };
      }
      return { status: 'ONLINE' };
    }
  );

  assert.equal(acquireCount, 2);
  assert.equal(submitCount, 2);
  assert.notEqual(submittedPayloads[0].captured_at, submittedPayloads[1].captured_at);
  assert.notEqual(submittedPayloads[0].latitude, submittedPayloads[1].latitude);
  assert.equal(result?.availability.status, 'ONLINE');
});

test('sendLocationWithStaleRetry does not retry more than once if second STALE_LOCATION fails', async () => {
  let submitCount = 0;

  await assert.rejects(
    () =>
      sendLocationWithStaleRetry(
        async () => ({
          latitude: 12.9716,
          longitude: 77.5946,
          captured_at: new Date().toISOString(),
        }),
        async () => {
          submitCount += 1;
          throw {
            isAxiosError: true,
            response: { status: 400, data: { code: 'STALE_LOCATION', message: 'Stale' } },
          };
        }
      ),
    (err) => isStaleLocation400Error(err)
  );

  assert.equal(submitCount, 2);
});

test('sendLocationWithStaleRetry does not retry unrelated HTTP 400 errors', async () => {
  let submitCount = 0;

  await assert.rejects(
    () =>
      sendLocationWithStaleRetry(
        async () => ({
          latitude: 12.9716,
          longitude: 77.5946,
          captured_at: new Date().toISOString(),
        }),
        async () => {
          submitCount += 1;
          throw {
            isAxiosError: true,
            response: { status: 400, data: { code: 'VALIDATION_ERROR', message: 'Bad' } },
          };
        }
      )
  );

  assert.equal(submitCount, 1);
});

test('sendLocationWithStaleRetry aborts if lifecycle is stopped before submission', async () => {
  let submitCount = 0;
  let active = true;

  const result = await sendLocationWithStaleRetry(
    async () => {
      active = false;
      return {
        latitude: 12.9716,
        longitude: 77.5946,
        captured_at: new Date().toISOString(),
      };
    },
    async () => {
      submitCount += 1;
      return { status: 'ONLINE' };
    },
    () => active
  );

  assert.equal(result, null);
  assert.equal(submitCount, 0);
});
