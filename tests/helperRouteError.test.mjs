import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHelperRouteError } from '../src/utils/helperRouteError.ts';

test('maps route API failures to safe actionable messages', () => {
  assert.match(getHelperRouteError(undefined, false), /connection/i);
  assert.match(getHelperRouteError(401, true), /session/i);
  assert.match(getHelperRouteError(403, true), /assigned/i);
  assert.match(getHelperRouteError(404, true), /booking remains active/i);
  assert.match(getHelperRouteError(409, true, 'STALE_LOCATION'), /fresh Helper location/i);
  assert.match(getHelperRouteError(409, true, 'ASSIGNMENT_CHANGED'), /assignment or status changed/i);
  assert.match(getHelperRouteError(409, true), /current booking/i);
  assert.match(getHelperRouteError(503, true), /temporarily unavailable/i);
  assert.doesNotMatch(getHelperRouteError(500, true), /password|token|secret/i);
});
