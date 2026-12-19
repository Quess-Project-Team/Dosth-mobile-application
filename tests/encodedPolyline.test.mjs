import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeEncodedPolyline,
  formatRouteDistance,
  formatRouteEta,
} from '../src/utils/encodedPolyline.ts';

test('decodes backend encoded road geometry', () => {
  assert.deepEqual(decodeEncodedPolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@'), [
    { latitude: 38.5, longitude: -120.2 },
    { latitude: 40.7, longitude: -120.95 },
    { latitude: 43.252, longitude: -126.453 },
  ]);
});

test('rejects malformed, incomplete, oversized and single point geometry', () => {
  assert.deepEqual(decodeEncodedPolyline('!'), []);
  assert.deepEqual(decodeEncodedPolyline('??'), []);
  assert.deepEqual(decodeEncodedPolyline('a'.repeat(16385)), []);
});

test('formats only provider supplied distance and ETA values', () => {
  assert.equal(formatRouteDistance(1250), '1.3 km');
  assert.equal(formatRouteEta(90), '2 min');
  assert.equal(formatRouteEta(null), null);
  assert.equal(formatRouteEta(0), null);
  assert.equal(formatRouteDistance(Number.NaN), null);
});
