import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBookingCoordinates } from '../src/utils/bookingCoordinates.ts';

test('accepts valid coordinates', () => {
  assert.deepEqual(
    parseBookingCoordinates('17.4483', '78.3915'),
    { latitude: 17.4483, longitude: 78.3915 }
  );
});

test('accepts valid negative coordinates', () => {
  assert.deepEqual(
    parseBookingCoordinates('-33.8688', '-70.6693'),
    { latitude: -33.8688, longitude: -70.6693 }
  );
});

test('accepts explicitly entered zero coordinates', () => {
  assert.deepEqual(
    parseBookingCoordinates('0', '0'),
    { latitude: 0, longitude: 0 }
  );
});

test('rejects empty latitude', () => {
  assert.equal(parseBookingCoordinates('', '78.3915'), null);
});

test('rejects empty longitude', () => {
  assert.equal(parseBookingCoordinates('17.4483', ''), null);
});

test('rejects whitespace-only coordinates', () => {
  assert.equal(parseBookingCoordinates('   ', '   '), null);
});

test('rejects non-numeric coordinates', () => {
  assert.equal(parseBookingCoordinates('abc', '78'), null);
  assert.equal(parseBookingCoordinates('17', 'xyz'), null);
});

test('rejects non-finite coordinates', () => {
  assert.equal(parseBookingCoordinates('Infinity', '78'), null);
  assert.equal(parseBookingCoordinates('17', 'NaN'), null);
});

test('rejects out-of-range latitude', () => {
  assert.equal(parseBookingCoordinates('91', '78'), null);
  assert.equal(parseBookingCoordinates('-91', '78'), null);
});

test('rejects out-of-range longitude', () => {
  assert.equal(parseBookingCoordinates('17', '181'), null);
  assert.equal(parseBookingCoordinates('17', '-181'), null);
});

test('accepts valid coordinate boundaries', () => {
  assert.deepEqual(
    parseBookingCoordinates('90', '180'),
    { latitude: 90, longitude: 180 }
  );

  assert.deepEqual(
    parseBookingCoordinates('-90', '-180'),
    { latitude: -90, longitude: -180 }
  );
});

test('accepts surrounding whitespace on valid coordinates', () => {
  assert.deepEqual(
    parseBookingCoordinates(' 17.4483 ', ' 78.3915 '),
    { latitude: 17.4483, longitude: 78.3915 }
  );
});